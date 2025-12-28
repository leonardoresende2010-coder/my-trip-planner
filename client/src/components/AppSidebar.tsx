import { useLocation, Link } from "wouter";
import { MapPin, Brain, FileText, Compass, Navigation, User } from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
} from "@/components/ui/sidebar";

const menuItems = [
  {
    title: "Dashboard",
    url: "/",
    icon: MapPin,
    description: "Buscar destinos",
  },
  {
    title: "Explorar",
    url: "/explore",
    icon: Navigation,
    description: "Pontos de interesse",
  },
  {
    title: "Planejador IA",
    url: "/planner",
    icon: Brain,
    description: "Sugestões inteligentes",
  },
  {
    title: "Documentos",
    url: "/documents",
    icon: FileText,
    description: "Carteira de viagem",
  },
  {
    title: "Meu Perfil",
    url: "/profile",
    icon: User,
    description: "Preferências de viagem",
  },
];

export function AppSidebar() {
  const [location] = useLocation();

  return (
    <Sidebar>
      <SidebarHeader className="p-4">
        <Link href="/">
          <div className="flex items-center gap-3 hover-elevate active-elevate-2 rounded-md p-2 cursor-pointer">
            <div className="flex h-10 w-10 items-center justify-center rounded-md bg-primary text-primary-foreground">
              <Compass className="h-6 w-6" />
            </div>
            <div className="flex flex-col">
              <span className="text-lg font-semibold" data-testid="text-app-title">
                Perrengue
              </span>
              <span className="text-xs text-muted-foreground">
                Planejador de Viagem
              </span>
            </div>
          </div>
        </Link>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Menu Principal</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {menuItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton
                    asChild
                    isActive={location === item.url}
                    data-testid={`link-nav-${item.title.toLowerCase().replace(/\s/g, "-")}`}
                  >
                    <Link href={item.url}>
                      <item.icon className="h-5 w-5" />
                      <div className="flex flex-col">
                        <span>{item.title}</span>
                        <span className="text-xs text-muted-foreground">
                          {item.description}
                        </span>
                      </div>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="p-4">
        <div className="text-xs text-muted-foreground text-center">
          Curadoria Anti-Turismo
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
