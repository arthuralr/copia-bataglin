
'use client';

import Link from 'next/link';
import {
  Bell,
  CircleUser,
  Home,
  Menu,
  Package,
  Search,
  Users,
  BarChart3,
  Calendar,
  DollarSign,
  Lightbulb,
  Settings,
  Target,
  Trello,
  Users2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { useAuth } from '@/context/auth-context';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { getDatabase, onValue, ref } from 'firebase/database';
import { app } from '@/lib/firebase';
import type { Client } from '@/types';
import { Badge } from './ui/badge';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from './ui/card';
import { ThemeToggle } from './theme-toggle';

export function AdminHeader() {
  const { logout, userProfile } = useAuth();
  const router = useRouter();
  const [newLeads, setNewLeads] = useState<Client[]>([]);
  const newLeadsCount = newLeads.length;

  useEffect(() => {
    const db = getDatabase(app);
    const clientsRef = ref(db, 'clients');
    const unsubscribe = onValue(clientsRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const unreadLeads = Object.values(data as { [key: string]: Client }).filter(
          (client) => client.lead && client.viewed === false
        ).sort((a,b) => b.createdAt - a.createdAt);
        setNewLeads(unreadLeads);
      } else {
        setNewLeads([]);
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
  ].filter(item => !item.adminOnly || userProfile?.role === 'admin');


  return (
    <header className="flex h-14 items-center gap-4 border-b bg-background px-4 lg:h-[60px] lg:px-6">
      <Sheet>
        <SheetTrigger asChild>
          <Button variant="outline" size="icon" className="shrink-0 md:hidden">
            <Menu className="h-5 w-5" />
            <span className="sr-only">Toggle navigation menu</span>
          </Button>
        </SheetTrigger>
        <SheetContent side="left" className="flex flex-col">
          <nav className="grid gap-2 text-lg font-medium">
            <Link href="/admin" className="flex items-center gap-2 text-lg font-semibold mb-4">
              <Home className="h-6 w-6 text-primary" />
              <span>Painel do Corretor</span>
            </Link>
             {navItems.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                className="mx-[-0.65rem] flex items-center gap-4 rounded-xl px-3 py-2 text-muted-foreground hover:text-foreground"
              >
                <item.icon className="h-5 w-5" />
                {item.label}
                {item.notificationCount && item.notificationCount > 0 && (
                  <Badge className="ml-auto flex h-6 w-6 shrink-0 items-center justify-center rounded-full">
                    {item.notificationCount}
                  </Badge>
                )}
              </Link>
            ))}
          </nav>
        </SheetContent>
      </Sheet>

      <div className="w-full flex-1">
        {/* Search can be added here if needed */}
      </div>
      
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
            <Button variant="secondary" size="icon" className="rounded-full relative">
                <Bell className="h-5 w-5" />
                 {newLeadsCount > 0 && (
                    <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-xs text-white">
                        {newLeadsCount}
                    </span>
                 )}
                 <span className="sr-only">Toggle notifications</span>
            </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-80">
            <DropdownMenuLabel>Novos Leads</DropdownMenuLabel>
            <DropdownMenuSeparator />
            {newLeadsCount > 0 ? (
                newLeads.map(lead => (
                    <DropdownMenuItem key={lead.id} asChild>
                        <Link href="/admin/leads" className="flex flex-col items-start gap-1">
                            <p className="font-semibold">{lead.name}</p>
                            <p className="text-xs text-muted-foreground">{lead.source || 'Sem origem definida'}</p>
                        </Link>
                    </DropdownMenuItem>
                ))
            ) : (
                 <p className="p-2 text-sm text-muted-foreground">Nenhuma nova notificação.</p>
            )}
        </DropdownMenuContent>
      </DropdownMenu>

      <ThemeToggle />

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="secondary" size="icon" className="rounded-full">
            <CircleUser className="h-5 w-5" />
            <span className="sr-only">Toggle user menu</span>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuLabel>Minha Conta</DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem>Configurações</DropdownMenuItem>
          <DropdownMenuItem>Suporte</DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={handleLogout}>Sair</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </header>
  );
}
