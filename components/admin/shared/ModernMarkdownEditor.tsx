"use client";

import { useId, useState, useRef } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Heading1, Heading2, Type, Link as LinkIcon, Eye, PenLine, Bold, Italic, List, Quote, Table as TableIcon } from "lucide-react";
import type { ReactNode } from "react";
import ArticleMarkdown from "@/app/[locale]/(public)/publications/[slug]/ArticleMarkdown";

interface ModernMarkdownEditorProps {
  value: string;
  onChange: (value: string) => void;
  label?: string;
  placeholder?: string;
  /** Variante plus basse, pour un formulaire en fenêtre (annonces). */
  compact?: boolean;
  /** Remplace le rendu de l'aperçu : il doit montrer ce que verra le public. */
  renderPreview?: (value: string) => ReactNode;
}

export function ModernMarkdownEditor({ 
  value, 
  onChange, 
  label = "Description", 
  placeholder = "# Votre contenu ici...",
  compact = false,
  renderPreview,
}: ModernMarkdownEditorProps) {
  const [activeTab, setActiveTab] = useState<"write" | "preview">("write");
  const fieldId = useId();
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const insertText = (before: string, after: string = "") => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selection = value.substring(start, end);
    const newValue = 
      value.substring(0, start) + 
      before + (selection || "") + after + 
      value.substring(end);

    onChange(newValue);
    
    // Defer focusing back to maintain cursor position
    setTimeout(() => {
      textarea.focus();
      const newPos = start + before.length + (selection.length || 0);
      textarea.setSelectionRange(newPos, newPos);
    }, 0);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Label htmlFor={fieldId} className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">{label}</Label>
        <span className="text-[9px] font-bold text-primary/50 uppercase tracking-tighter">Markdown supporté</span>
      </div>

      <div className={`border border-border/60 overflow-hidden bg-background/50 backdrop-blur-sm shadow-inner transition-all focus-within:border-primary/40 focus-within:ring-4 focus-within:ring-primary/5 flex flex-col group/editor ${compact ? "rounded-2xl min-h-[300px]" : "rounded-[2.5rem] min-h-[450px]"}`}>
        <Tabs 
          value={activeTab} 
          onValueChange={(v) => setActiveTab(v as "write" | "preview")} 
          className="w-full flex-1 flex flex-col"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 bg-muted/40 dark:bg-muted/20 px-6 py-3 border-b border-border/40">
            <TabsList className="bg-transparent h-9 p-0 gap-6">
              <TabsTrigger value="write" className="bg-transparent data-[state=active]:bg-transparent data-[state=active]:text-primary font-black uppercase text-[10px] tracking-[0.25em] shadow-none p-0 h-auto">
                <PenLine size={16} className="mr-2.5" /> Écrire
              </TabsTrigger>
              <TabsTrigger value="preview" className="bg-transparent data-[state=active]:bg-transparent data-[state=active]:text-primary font-black uppercase text-[10px] tracking-[0.25em] shadow-none p-0 h-auto">
                <Eye size={16} className="mr-2.5" /> Aperçu
              </TabsTrigger>
            </TabsList>

            {activeTab === "write" && (
              <div className="flex flex-wrap items-center gap-0.5 p-1 bg-background/50 rounded-xl border border-border/20 shadow-sm">
                <Button type="button" variant="ghost" size="icon" className="h-9 w-9 text-muted-foreground hover:text-primary hover:bg-primary/10 rounded-lg transition-all" onClick={() => insertText("# ")} title="Titre">
                  <Heading1 size={16} />
                </Button>
                <Button type="button" variant="ghost" size="icon" className="h-9 w-9 text-muted-foreground hover:text-primary hover:bg-primary/10 rounded-lg transition-all" onClick={() => insertText("## ")} title="Sous-titre">
                  <Heading2 size={16} />
                </Button>
                <div className="w-px h-6 bg-border/40 mx-1" />
                <Button type="button" variant="ghost" size="icon" className="h-9 w-9 text-muted-foreground hover:text-primary hover:bg-primary/10 rounded-lg transition-all" onClick={() => insertText("**", "**")} title="Gras">
                  <Bold size={16} />
                </Button>
                <Button type="button" variant="ghost" size="icon" className="h-9 w-9 text-muted-foreground hover:text-primary hover:bg-primary/10 rounded-lg transition-all" onClick={() => insertText("*", "*")} title="Italique">
                  <Italic size={16} />
                </Button>
                <Button type="button" variant="ghost" size="icon" className="h-9 w-9 text-muted-foreground hover:text-primary hover:bg-primary/10 rounded-lg transition-all" onClick={() => insertText("\n- ")} title="Liste">
                  <List size={16} />
                </Button>
                <Button type="button" variant="ghost" size="icon" className="h-9 w-9 text-muted-foreground hover:text-primary hover:bg-primary/10 rounded-lg transition-all" onClick={() => insertText("\n> ")} title="Citation">
                  <Quote size={16} />
                </Button>
                <Button type="button" variant="ghost" size="icon" className="h-9 w-9 text-muted-foreground hover:text-primary hover:bg-primary/10 rounded-lg transition-all" onClick={() => insertText("\n| Colonne 1 | Colonne 2 |\n| --- | --- |\n| ", " |  |\n")} title="Tableau">
                  <TableIcon size={16} />
                </Button>
                <div className="w-px h-6 bg-border/40 mx-1" />
                <Button type="button" variant="ghost" size="icon" className="h-9 w-9 text-muted-foreground hover:text-primary hover:bg-primary/10 rounded-lg transition-all" onClick={() => insertText("\n\n")} title="Paragraphe">
                  <Type size={14} />
                </Button>
                <Button type="button" variant="ghost" size="icon" className="h-9 w-9 text-muted-foreground hover:text-primary hover:bg-primary/10 rounded-lg transition-all" onClick={() => insertText("[", "](url)")} title="Lien">
                  <LinkIcon size={16} />
                </Button>
              </div>
            )}
          </div>

          <TabsContent value="write" className="mt-0 outline-none flex-1 flex">
            <Textarea 
              id={fieldId}
              ref={textareaRef}
              className={`flex-1 border-0 rounded-none bg-transparent font-mono text-[13px] leading-relaxed focus-visible:ring-0 text-foreground resize-none selection:bg-primary/20 ${compact ? "min-h-[230px] p-4" : "min-h-[380px] p-8"}`}
              placeholder={placeholder}
              value={value}
              onChange={(e) => onChange(e.target.value)}
            />
          </TabsContent>

          <TabsContent value="preview" className="mt-0 outline-none flex-1 overflow-auto bg-muted/[0.02]">
            <div className={`animate-in fade-in duration-500 ${compact ? "p-5" : "p-10"}`}>
              {value ? (
                renderPreview ? renderPreview(value) : <ArticleMarkdown content={value} />
              ) : (
                <p className="text-sm text-muted-foreground italic">Aucun contenu à prévisualiser</p>
              )}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
