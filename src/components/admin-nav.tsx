'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Home, Package, Settings, LogOut, Users, Calendar, Target, DollarSign, Lightbulb, Trello, BarChart3, Users2, Archive } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/context/auth-context';
import { cn } from '@/lib/utils';
import { useEffect, useState } from 'react';
import { getDatabase, ref, onValue } from 'firebase/database';
import { app } from '@/lib/firebase';
import type { Client } from '@/types';

export function AdminNav() {
  const pathname = usePathname();
  const { logout, userProfile } = useAuth();
  const router = useRouter();
  const [newLeadsCount, setNewLeadsCount] = useState(0);

  useEffect(() => {
    const db = getDatabase(app);
    const clientsRef = ref(db, 'clients');
    const unsubscribe = onValue(clientsRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const unreadLeads = Object.values(data as { [key: string]: Client }).filter(
          (client) => client.lead && client.viewed === false
        );
        setNewLeadsCount(unreadLeads.length);
      } else {
        setNewLeadsCount(0);
      }
    });

    return () => unsubscribe();
  }, []);

  const handleLogout = async () => {
    await logout();
    router.push('/login');
  };

  const navItems = [
    { href: '/admin', label: 'Painel', icon: Home },
    { href: '/admin/kanban', label: 'Kanban', icon: Trello },
    { href: '/admin/imoveis', label: 'Imóveis', icon: Package },
    { href: '/admin/leads', label: 'Leads', icon: Target, notificationCount: newLeadsCount },
    { href: '/admin/clientes', label: 'Clientes', icon: Users },
    { href: '/admin/sugestoes', label: 'Sugestões', icon: Lightbulb },
    { href: '/admin/agenda', label: 'Agenda', icon: Calendar },
    { href: '/admin/financeiro', label: 'Financeiro', icon: DollarSign },
    { href: '/admin/relatorios', label: 'Relatórios', icon: BarChart3 },
    { href: '/admin/colaboradores', label: 'Colaboradores', icon: Users2, adminOnly: true },
    { href: '/admin/site', label: 'Site', icon: Settings },
  ];
  
  const filteredNavItems = navItems.filter(item => {
    return !item.adminOnly || userProfile?.role === 'admin';
  });
  
  const isActive = (href: string) => {
      if (href === '/admin') return pathname === href;
      return pathname.startsWith(href);
  }

  return (
    <div className="hidden border-r bg-background md:block">
      <div className="flex h-full max-h-screen flex-col gap-2">
        <div className="flex h-14 items-center border-b px-4 lg:h-[60px] lg:px-6">
          <Link href="/admin" className="flex items-center gap-2 font-semibold">
            <Home className="h-6 w-6 text-primary" />
            <span className="">Painel do Corretor</span>
          </Link>
        </div>
        <div className="flex-1">
          <nav className="grid items-start px-2 text-sm font-medium lg:px-4">
            {filteredNavItems.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                className={cn(
                  'flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary',
                  isActive(item.href) && 'bg-muted text-primary'
                )}
              >
                <item.icon className="h-4 w-4" />
                {item.label}
                {item.notificationCount && item.notificationCount > 0 && (
                  <span className="ml-auto flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-red-500 text-xs text-white">
                    {item.notificationCount}
                  </span>
                )}
              </Link>
            ))}
             <Link
                href="/admin/imoveis/arquivados"
                className={cn(
                  'flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary',
                  isActive('/admin/imoveis/arquivados') && 'bg-muted text-primary'
                )}
              >
                <Archive className="h-4 w-4" />
                Arquivados
              </Link>
          </nav>
        </div>
        <div className="mt-auto p-4">
           <Button variant="ghost" className="w-full justify-start" onClick={handleLogout}>
             <LogOut className="mr-2 h-4 w-4" />
             Sair
           </Button>
        </div>
      </div>
    </div>
  );
}
