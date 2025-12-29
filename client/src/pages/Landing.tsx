import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Plane, MapPin, FileText, Compass, Users, Shield } from "lucide-react";
import aviadorVideo from "@assets/aviador-1_1766968378670.mp4";

export default function Landing() {
  const handleLogin = () => {
    window.location.href = "/api/login";
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#1E3A8A] via-[#1e40af] to-[#3b82f6] overflow-hidden relative">
      <div className="absolute inset-0 bg-black/20" />
      
      <div className="absolute top-1/4 w-full h-32 overflow-hidden pointer-events-none">
        <video 
          src={aviadorVideo} 
          autoPlay 
          muted 
          loop 
          className="h-full object-cover"
          style={{
            animation: "slideLeftToRight 15s linear infinite"
          }}
        />
      </div>
      
      <div className="relative z-10 container mx-auto px-4 py-12">
        <header className="text-center mb-16">
          <div className="flex items-center justify-center gap-3 mb-6">
            <Plane className="h-12 w-12 text-white" />
            <h1 className="text-4xl md:text-5xl font-bold text-white">No perrengue</h1>
          </div>
          
          <h2 className="text-2xl md:text-3xl text-white/90 font-light mb-4">
            Bem vindo ao No perrengue
          </h2>
          <p className="text-xl text-white/80 max-w-2xl mx-auto">
            Sua curadoria anti-frustração para viagens internacionais
          </p>
        </header>

        <div className="max-w-4xl mx-auto mb-16">
          <Card className="bg-white/95 backdrop-blur-md shadow-2xl">
            <CardHeader className="text-center pb-2">
              <CardTitle className="text-2xl text-[#1E3A8A]">
                Planeje sua viagem com inteligência
              </CardTitle>
              <CardDescription className="text-base">
                Evite os perrengues e descubra destinos perfeitos para viajantes brasileiros
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div className="text-center p-4">
                  <div className="w-12 h-12 rounded-full bg-[#1E3A8A]/10 flex items-center justify-center mx-auto mb-3">
                    <Shield className="h-6 w-6 text-[#1E3A8A]" />
                  </div>
                  <h3 className="font-semibold text-foreground mb-1">Índice de Perrengue</h3>
                  <p className="text-sm text-muted-foreground">
                    Avaliação de segurança e assédio de vendedores
                  </p>
                </div>
                
                <div className="text-center p-4">
                  <div className="w-12 h-12 rounded-full bg-[#1E3A8A]/10 flex items-center justify-center mx-auto mb-3">
                    <Compass className="h-6 w-6 text-[#1E3A8A]" />
                  </div>
                  <h3 className="font-semibold text-foreground mb-1">Curadoria Lado B</h3>
                  <p className="text-sm text-muted-foreground">
                    Sugestões autênticas fora do circuito turístico
                  </p>
                </div>
                
                <div className="text-center p-4">
                  <div className="w-12 h-12 rounded-full bg-[#1E3A8A]/10 flex items-center justify-center mx-auto mb-3">
                    <Users className="h-6 w-6 text-[#1E3A8A]" />
                  </div>
                  <h3 className="font-semibold text-foreground mb-1">Perfil Personalizado</h3>
                  <p className="text-sm text-muted-foreground">
                    Recomendações baseadas no seu estilo de viagem
                  </p>
                </div>
              </div>
              
              <div className="text-center">
                <Button 
                  onClick={handleLogin} 
                  size="lg" 
                  className="bg-[#1E3A8A] hover:bg-[#1e40af] text-white px-12"
                  data-testid="button-login"
                >
                  Entrar com Google ou GitHub
                </Button>
                <p className="text-sm text-muted-foreground mt-3">
                  Login seguro via Replit Auth
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto">
          <Card className="bg-white/10 backdrop-blur-sm border-white/20">
            <CardContent className="p-6 text-center">
              <MapPin className="h-8 w-8 text-white mx-auto mb-3" />
              <h3 className="font-semibold text-white mb-2">Destinos</h3>
              <p className="text-sm text-white/70">
                Análise completa de custos, clima e receptividade
              </p>
            </CardContent>
          </Card>
          
          <Card className="bg-white/10 backdrop-blur-sm border-white/20">
            <CardContent className="p-6 text-center">
              <Compass className="h-8 w-8 text-white mx-auto mb-3" />
              <h3 className="font-semibold text-white mb-2">Planejador Inteligente</h3>
              <p className="text-sm text-white/70">
                Roteiros inteligentes com pontos de interesse
              </p>
            </CardContent>
          </Card>
          
          <Card className="bg-white/10 backdrop-blur-sm border-white/20">
            <CardContent className="p-6 text-center">
              <FileText className="h-8 w-8 text-white mx-auto mb-3" />
              <h3 className="font-semibold text-white mb-2">Documentos</h3>
              <p className="text-sm text-white/70">
                Carteira digital para passaportes e reservas
              </p>
            </CardContent>
          </Card>
          
          <Card className="bg-white/10 backdrop-blur-sm border-white/20">
            <CardContent className="p-6 text-center">
              <Plane className="h-8 w-8 text-white mx-auto mb-3" />
              <h3 className="font-semibold text-white mb-2">Explorar</h3>
              <p className="text-sm text-white/70">
                POIs com avaliações de brasileiros e vídeos
              </p>
            </CardContent>
          </Card>
        </div>

        <footer className="text-center mt-16 text-white/60 text-sm">
          <p>Planejado para viajantes brasileiros</p>
        </footer>
      </div>
    </div>
  );
}
