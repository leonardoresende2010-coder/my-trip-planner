import { useState, useRef } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { FileText, Upload, Trash2, Eye, Loader2, File, Image, AlertCircle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { EmptyState } from "@/components/EmptyState";
import { LoadingState } from "@/components/LoadingState";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Document } from "@shared/schema";

function formatFileSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function getDocumentIcon(mimeType: string) {
  if (mimeType.startsWith("image/")) {
    return <Image className="h-5 w-5" />;
  }
  return <File className="h-5 w-5" />;
}

function getDocumentTypeLabel(type: string) {
  const types: Record<string, string> = {
    passport: "Passaporte",
    reservation: "Reserva",
    ticket: "Bilhete",
    insurance: "Seguro",
    visa: "Visto",
    other: "Outro",
  };
  return types[type] || type;
}

export default function Documents() {
  const [previewDoc, setPreviewDoc] = useState<Document | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const { data: documents, isLoading } = useQuery<Document[]>({
    queryKey: ["/api/documents"],
  });

  const uploadMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("type", detectDocumentType(file.name));
      
      const response = await fetch("/api/documents", {
        method: "POST",
        body: formData,
      });
      
      if (!response.ok) {
        throw new Error("Falha ao enviar arquivo");
      }
      
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/documents"] });
      toast({
        title: "Documento enviado",
        description: "Seu documento foi salvo com sucesso.",
      });
    },
    onError: () => {
      toast({
        title: "Erro",
        description: "Falha ao enviar documento. Tente novamente.",
        variant: "destructive",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest("DELETE", `/api/documents/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/documents"] });
      toast({
        title: "Documento excluído",
        description: "O documento foi removido da sua carteira.",
      });
    },
    onError: () => {
      toast({
        title: "Erro",
        description: "Falha ao excluir documento. Tente novamente.",
        variant: "destructive",
      });
    },
  });

  const detectDocumentType = (filename: string): string => {
    const lower = filename.toLowerCase();
    if (lower.includes("passaporte") || lower.includes("passport")) return "passport";
    if (lower.includes("reserva") || lower.includes("booking") || lower.includes("hotel")) return "reservation";
    if (lower.includes("bilhete") || lower.includes("ticket") || lower.includes("voo") || lower.includes("flight")) return "ticket";
    if (lower.includes("seguro") || lower.includes("insurance")) return "insurance";
    if (lower.includes("visto") || lower.includes("visa")) return "visa";
    return "other";
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        toast({
          title: "Arquivo muito grande",
          description: "O tamanho máximo permitido é 10MB.",
          variant: "destructive",
        });
        return;
      }
      uploadMutation.mutate(file);
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        toast({
          title: "Arquivo muito grande",
          description: "O tamanho máximo permitido é 10MB.",
          variant: "destructive",
        });
        return;
      }
      uploadMutation.mutate(file);
    }
  };

  return (
    <div className="flex-1 overflow-auto">
      <div className="max-w-4xl mx-auto p-6 space-y-6">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold flex items-center gap-3" data-testid="text-documents-title">
            <FileText className="h-8 w-8 text-primary" />
            Carteira de Documentos
          </h1>
          <p className="text-muted-foreground">
            Armazene PDFs e imagens do seu passaporte, reservas de hotel, bilhetes de avião e outros documentos de viagem.
          </p>
        </div>

        <Card>
          <CardContent className="p-6">
            <div
              className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-8 text-center hover:border-primary/50 transition-colors cursor-pointer"
              onDrop={handleDrop}
              onDragOver={(e) => e.preventDefault()}
              onClick={() => fileInputRef.current?.click()}
              data-testid="dropzone-upload"
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.jpg,.jpeg,.png,.gif,.webp"
                onChange={handleFileChange}
                className="hidden"
                data-testid="input-file-upload"
              />
              {uploadMutation.isPending ? (
                <div className="flex flex-col items-center">
                  <Loader2 className="h-10 w-10 animate-spin text-primary mb-4" />
                  <p className="text-muted-foreground">Enviando documento...</p>
                </div>
              ) : (
                <>
                  <Upload className="h-10 w-10 text-muted-foreground mx-auto mb-4" />
                  <p className="font-medium mb-1">Arraste um arquivo ou clique para enviar</p>
                  <p className="text-sm text-muted-foreground">
                    Suporta PDF, JPG, PNG (máximo 10MB)
                  </p>
                </>
              )}
            </div>
          </CardContent>
        </Card>

        {isLoading && <LoadingState message="Carregando documentos..." />}

        {documents && documents.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between gap-2">
                <span>Seus Documentos</span>
                <Badge variant="secondary">{documents.length}</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[400px]">
                <div className="space-y-3">
                  {documents.map((doc) => (
                    <div
                      key={doc.id}
                      className="flex items-center justify-between p-4 rounded-lg bg-muted/50 hover-elevate"
                      data-testid={`card-document-${doc.id}`}
                    >
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                          {getDocumentIcon(doc.mimeType)}
                        </div>
                        <div>
                          <p className="font-medium line-clamp-1">{doc.name}</p>
                          <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <Badge variant="outline" size="sm">
                              {getDocumentTypeLabel(doc.type)}
                            </Badge>
                            <span>{formatFileSize(doc.size)}</span>
                            <span>•</span>
                            <span>{new Date(doc.createdAt).toLocaleDateString("pt-BR")}</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Dialog>
                          <DialogTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => setPreviewDoc(doc)}
                              data-testid={`button-preview-${doc.id}`}
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="max-w-4xl max-h-[90vh]">
                            <DialogHeader>
                              <DialogTitle>{doc.name}</DialogTitle>
                            </DialogHeader>
                            <div className="overflow-auto max-h-[70vh]">
                              {doc.mimeType.startsWith("image/") ? (
                                <img
                                  src={doc.fileData}
                                  alt={doc.name}
                                  className="max-w-full h-auto rounded-lg"
                                />
                              ) : doc.mimeType === "application/pdf" ? (
                                <iframe
                                  src={doc.fileData}
                                  className="w-full h-[60vh] rounded-lg"
                                  title={doc.name}
                                />
                              ) : (
                                <div className="flex items-center justify-center p-8 text-muted-foreground">
                                  <AlertCircle className="h-8 w-8 mr-2" />
                                  Visualização não disponível para este tipo de arquivo
                                </div>
                              )}
                            </div>
                          </DialogContent>
                        </Dialog>

                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="text-destructive hover:text-destructive"
                              data-testid={`button-delete-${doc.id}`}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Excluir documento?</AlertDialogTitle>
                              <AlertDialogDescription>
                                Esta ação não pode ser desfeita. O documento "{doc.name}" será permanentemente removido.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancelar</AlertDialogCancel>
                              <AlertDialogAction
                                onClick={() => deleteMutation.mutate(doc.id)}
                                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                              >
                                Excluir
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        )}

        {documents && documents.length === 0 && !isLoading && (
          <EmptyState
            icon={FileText}
            title="Nenhum documento"
            description="Envie PDFs e imagens dos seus documentos de viagem para ter tudo organizado em um só lugar."
            action={
              <Button onClick={() => fileInputRef.current?.click()}>
                <Upload className="h-4 w-4 mr-2" />
                Enviar Primeiro Documento
              </Button>
            }
          />
        )}
      </div>
    </div>
  );
}
