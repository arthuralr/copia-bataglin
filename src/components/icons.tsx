import { SVGProps } from "react";
import { Home } from 'lucide-react';

export const Icons = {
  logo: (props: SVGProps<SVGSVGElement>) => (
    <Home {...props} />
  ),
};
