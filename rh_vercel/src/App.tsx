import { useState, useRef, useEffect } from "react";
import { 
  Send, User, Bot, Briefcase, Info, ChevronRight, Loader2, 
  Factory, CalendarCheck, ReceiptText, Download, ArrowRight, 
  Home, FolderOpen, Plus, MessageSquare, Menu, Bell, Lock, Mail, Eye, EyeOff
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import ReactMarkdown from "react-markdown";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { Message, ChatHistoryItem } from "./types";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const SUGGESTIONS = [
  "Baixar último holerite",
  "Verificar regras de férias",
  "Enviar atestado médico",
  "Dúvidas sobre jornada",
];

type View = "home" | "ai" | "docs";

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentView, setCurrentView] = useState<View>("home");
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPass, setLoginPass] = useState("");
  const [showPass, setShowPass] = useState(false);
  
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "model",
      text: "Olá! Sou seu Assistente de RH Virtual. Como posso ajudar com suas dúvidas sobre direitos e obrigações hoje?",
    },
  ]);
  const [apiStatus, setApiStatus] = useState<"checking" | "up" | "down" | "no-key">("checking");
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch("/api/health")
      .then(r => r.json())
      .then(data => {
        if (data.status === "ok") {
          setApiStatus(data.hasApiKey ? "up" : "no-key");
        } else {
          setApiStatus("down");
        }
      })
      .catch(() => setApiStatus("down"));
  }, []);

  useEffect(() => {
    if (scrollRef.current && currentView === "ai") {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading, currentView]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (loginEmail && loginPass) {
      setIsAuthenticated(true);
    }
  };

  const handleSend = async (text: string = input) => {
    if (!text.trim() || isLoading) return;

    if (currentView !== "ai") {
      setCurrentView("ai");
    }

    const userMessage: Message = { role: "user", text };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);

    try {
      const history: ChatHistoryItem[] = messages.map((m) => ({
        role: m.role,
        parts: [{ text: m.text }],
      }));

      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text, history }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.details || data.error || `Server error: ${response.status}`);

      setMessages((prev) => [...prev, { role: "model", text: data.text }]);
    } catch (error: any) {
      console.error(error);
      setMessages((prev) => [
        ...prev,
        { role: "model", text: `Erro: ${error.message || "Desculpe, ocorreu um erro. Tente novamente."}` },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background font-sans text-on-surface flex flex-col">
      <AnimatePresence mode="wait">
        {!isAuthenticated ? (
          <motion.div
            key="login"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-primary flex items-center justify-center p-6 overflow-y-auto"
          >
            {/* Background Pattern */}
            <div className="absolute inset-0 opacity-10 mix-blend-overlay">
              <img 
                alt="Industrial Pattern" 
                className="w-full h-full object-cover" 
                src="https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&q=80&w=2070" 
              />
            </div>

            <motion.div 
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              className="bg-white w-full max-w-md rounded-[32px] p-8 md:p-12 shadow-2xl relative z-10"
            >
              <div className="flex flex-col items-center mb-10">
                <div className="w-16 h-16 bg-primary/5 rounded-2xl flex items-center justify-center text-primary mb-6">
                  <Factory className="w-10 h-10" />
                </div>
                <h1 className="text-2xl font-bold text-deep-navy text-center mb-2 tracking-tight">Delta Ultrassons</h1>
                <p className="text-on-surface-variant text-sm font-medium uppercase tracking-widest">Acesso do Colaborador</p>
              </div>

              <form onSubmit={handleLogin} className="space-y-6">
                <div>
                  <label className="block text-[10px] font-bold text-outline uppercase tracking-widest mb-2 ml-1">E-mail Corporativo</label>
                  <div className="relative">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-outline" />
                    <input 
                      type="email" 
                      required
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      className="w-full bg-gray-50 border border-border-subtle focus:border-secondary focus:bg-white rounded-2xl py-4 pl-12 pr-4 text-sm outline-none transition-all shadow-inner"
                      placeholder="seu.nome@delta.com.br"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-outline uppercase tracking-widest mb-2 ml-1">Senha de Acesso</label>
                  <div className="relative">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-outline" />
                    <input 
                      type={showPass ? "text" : "password"} 
                      required
                      value={loginPass}
                      onChange={(e) => setLoginPass(e.target.value)}
                      className="w-full bg-gray-50 border border-border-subtle focus:border-secondary focus:bg-white rounded-2xl py-4 pl-12 pr-12 text-sm outline-none transition-all shadow-inner"
                      placeholder="••••••••"
                    />
                    <button 
                      type="button"
                      onClick={() => setShowPass(!showPass)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-outline hover:text-secondary transition-colors"
                    >
                      {showPass ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                </div>

                <button 
                  type="submit"
                  className="w-full bg-secondary text-white font-bold py-4 rounded-2xl hover:bg-deep-navy transition-all active-scale shadow-lg shadow-secondary/20"
                >
                  Entrar no Portal
                </button>
              </form>

              <div className="mt-10 pt-8 border-t border-border-subtle text-center">
                <p className="text-xs text-on-surface-variant font-medium mb-4">Primeiro acesso ou esqueceu a senha?</p>
                <div className="flex flex-col gap-3">
                  <span className="text-secondary font-bold text-sm cursor-not-allowed opacity-50 hover:underline">
                    Solicitar cadastro ao RH
                  </span>
                  <span className="text-outline font-bold text-xs uppercase tracking-widest">
                    Apenas colaboradores ativos
                  </span>
                </div>
              </div>
            </motion.div>

            <p className="fixed bottom-8 text-white/40 text-[10px] font-bold uppercase tracking-[0.4em]">
              Delta Ultrassons S.A. • Segurança da Informação
            </p>
          </motion.div>
        ) : (
          <motion.div
            key="app"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex-1 flex flex-col"
          >
            {/* TopAppBar */}
            <header className="fixed top-0 left-0 right-0 z-50 bg-surface-white border-b border-border-subtle h-16 flex items-center shadow-sm">
              <div className="flex justify-between items-center w-full px-margin-mobile md:px-margin-desktop max-w-max-width mx-auto">
                <div className="flex items-center gap-3 cursor-pointer" onClick={() => setCurrentView("home")}>
                  <div className="text-primary">
                    <Factory className="w-8 h-8" />
                  </div>
                  <div className="flex flex-col">
                    <span className="font-bold text-lg leading-none tracking-tight text-primary">Delta Ultrassons</span>
                    <span className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider">Painel do Funcionário</span>
                  </div>
                </div>
                
                {/* Desktop Nav */}
                <nav className="hidden md:flex items-center gap-8 h-16">
                  <button 
                    onClick={() => setCurrentView("home")}
                    className={cn(
                      "h-full flex items-center px-1 font-medium text-sm transition-all border-b-2",
                      currentView === "home" ? "text-secondary border-secondary" : "text-on-surface-variant border-transparent hover:text-secondary"
                    )}
                  >
                    Início
                  </button>
                  <button 
                    onClick={() => setCurrentView("ai")}
                    className={cn(
                      "h-full flex items-center px-1 font-medium text-sm transition-all border-b-2",
                      currentView === "ai" ? "text-secondary border-secondary" : "text-on-surface-variant border-transparent hover:text-secondary"
                    )}
                  >
                    Assistente IA
                  </button>
                  <button 
                    onClick={() => setCurrentView("docs")}
                    className={cn(
                      "h-full flex items-center px-1 font-medium text-sm transition-all border-b-2",
                      currentView === "docs" ? "text-secondary border-secondary" : "text-on-surface-variant border-transparent hover:text-secondary"
                    )}
                  >
                    Documentos
                  </button>
                </nav>

                <div className="flex items-center gap-4">
                  <div className={cn(
                    "hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full border border-border-subtle",
                    apiStatus === "up" ? "bg-green-50" : "bg-orange-50"
                  )}>
                    <div className={cn(
                      "w-1.5 h-1.5 rounded-full",
                      apiStatus === "up" ? "bg-green-500 animate-pulse" : "bg-orange-500"
                    )} />
                    <span className="text-[10px] font-bold text-gray-600 uppercase tracking-tight">
                      {apiStatus === "up" ? "Online" : "Aguardando"}
                    </span>
                  </div>
                  <div className="w-10 h-10 rounded-full bg-surface-container-high border border-border-subtle overflow-hidden flex items-center justify-center">
                    <User className="w-5 h-5 text-outline" />
                  </div>
                </div>
              </div>
            </header>

            <main className="pt-16 pb-24 md:pb-8 flex-1 flex flex-col">
              <AnimatePresence mode="wait">
                {currentView === "home" && (
                  <motion.div
                    key="home"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    className="flex-1"
                  >
                    {/* Hero Section */}
                    <section className="relative overflow-hidden bg-primary py-12 md:py-20 text-white">
                      <div className="absolute inset-0 opacity-20 mix-blend-overlay">
                        <img 
                          alt="Industrial precision background" 
                          className="w-full h-full object-cover" 
                          src="https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&q=80&w=2070" 
                        />
                      </div>
                      <div className="relative px-margin-mobile md:px-margin-desktop max-w-max-width mx-auto">
                        <div className="max-w-2xl">
                          <h1 className="text-4xl md:text-5xl font-bold mb-4 tracking-tight">Bem-vindo de volta, {loginEmail.split('@')[0].split('.')[0] || "Ricardo"}.</h1>
                          <p className="text-lg md:text-xl text-on-primary-container opacity-90">
                            Seu painel de RH de precisão. Gerenciando sua carreira industrial com clareza ultrassônica.
                          </p>
                        </div>
                      </div>
                    </section>

                    {/* Bento Grid Dashboard */}
                    <div className="px-margin-mobile md:px-margin-desktop max-width-7xl mx-auto -mt-8 md:-mt-12 grid grid-cols-1 md:grid-cols-12 gap-6 pb-12">
                      {/* AI Assistant Prompt Card */}
                      <div className="md:col-span-8 bg-ai-accent border border-blue-100 rounded-2xl p-6 md:p-8 relative overflow-hidden group hover:border-secondary shadow-lg transition-all">
                        <div className="relative z-10 flex flex-col h-full justify-between">
                          <div>
                            <div className="flex items-center gap-2 mb-4">
                              <Bot className="w-5 h-5 text-secondary" />
                              <span className="font-mono text-[10px] font-bold text-secondary uppercase tracking-[0.2em]">ASSISTENTE DE PRECISÃO</span>
                            </div>
                            <h2 className="text-2xl md:text-3xl font-bold text-deep-navy mb-4 leading-tight">Como posso ajudar no seu fluxo de trabalho hoje?</h2>
                            <div className="flex flex-wrap gap-2 mb-8">
                              {SUGGESTIONS.map(s => (
                                <button 
                                  key={s}
                                  onClick={() => handleSend(s)}
                                  className="bg-surface-white hover:bg-secondary hover:text-white text-on-surface-variant text-xs font-semibold px-4 py-2 rounded-full border border-border-subtle transition-all active-scale shadow-sm"
                                >
                                  {s}
                                </button>
                              ))}
                            </div>
                          </div>
                          <div className="relative">
                            <input 
                              value={input}
                              onChange={(e) => setInput(e.target.value)}
                              onKeyDown={(e) => e.key === "Enter" && handleSend()}
                              className="w-full bg-surface-white border border-border-subtle focus:border-secondary focus:ring-1 focus:ring-secondary rounded-xl px-5 py-4 pr-12 text-sm shadow-inner" 
                              placeholder="Pergunte qualquer coisa sobre seu emprego..." 
                              type="text"
                            />
                            <button 
                              onClick={() => handleSend()}
                              className="absolute right-3 top-1/2 -translate-y-1/2 text-secondary hover:scale-110 transition-transform"
                            >
                              <Send className="w-6 h-6" />
                            </button>
                          </div>
                        </div>
                        <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-secondary/5 blur-[60px] rounded-full"></div>
                      </div>

                      {/* Vacation Balance Card */}
                      <div className="md:col-span-4 bg-surface-white border border-border-subtle rounded-2xl p-6 md:p-8 flex flex-col justify-between shadow-lg">
                        <div>
                          <div className="flex items-center justify-between mb-6">
                            <CalendarCheck className="w-6 h-6 text-outline" />
                            <span className="text-status-success text-[10px] font-bold uppercase p-1.5 rounded bg-status-success/10">Atual</span>
                          </div>
                          <p className="text-on-surface-variant text-[10px] font-bold uppercase tracking-widest mb-2">SALDO DE FÉRIAS</p>
                          <h3 className="text-4xl font-bold text-deep-navy leading-none">
                            24 <span className="text-base font-medium text-on-surface-variant">dias</span>
                          </h3>
                        </div>
                        <div className="mt-8">
                          <div className="w-full bg-surface-container rounded-full h-2 mb-6">
                            <motion.div 
                              initial={{ width: 0 }}
                              animate={{ width: "80%" }}
                              className="bg-primary h-2 rounded-full"
                            />
                          </div>
                          <button className="w-full bg-primary text-white font-bold text-sm py-4 rounded-xl hover:bg-deep-navy transition-all active-scale shadow-md">
                            Agendar Férias
                          </button>
                        </div>
                      </div>

                      {/* Payslips Summary Card */}
                      <div className="md:col-span-4 bg-surface-white border border-border-subtle rounded-2xl p-6 md:p-8 flex flex-col shadow-lg group hover:bg-gray-50 transition-colors">
                        <div className="flex items-center gap-4 mb-8">
                          <div className="w-12 h-12 rounded-2xl bg-surface-container flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-colors">
                            <ReceiptText className="w-6 h-6" />
                          </div>
                          <div>
                            <h4 className="font-bold text-lg text-deep-navy leading-none mb-1">Holerites</h4>
                            <p className="text-xs text-on-surface-variant">Atualizado há 2 dias</p>
                          </div>
                        </div>
                        <div className="space-y-3 mb-8">
                          <div className="flex justify-between items-center p-4 border border-border-subtle rounded-xl bg-white shadow-sm hover:border-secondary transition-colors cursor-pointer group/item">
                            <span className="font-semibold text-sm">Outubro 2023</span>
                            <Download className="w-5 h-5 text-secondary group-hover/item:scale-110 transition-transform" />
                          </div>
                          <div className="flex justify-between items-center p-4 border border-border-subtle rounded-xl bg-white shadow-sm hover:border-secondary transition-colors cursor-pointer group/item">
                            <span className="font-semibold text-sm">Setembro 2023</span>
                            <Download className="w-5 h-5 text-outline group-hover/item:scale-110 transition-transform" />
                          </div>
                        </div>
                        <button className="mt-auto text-primary font-bold text-sm flex items-center gap-2 hover:translate-x-1 transition-transform">
                          Ver histórico completo <ArrowRight className="w-4 h-4" />
                        </button>
                      </div>

                      {/* Announcements / News */}
                      <div className="md:col-span-8 bg-surface-white border border-border-subtle rounded-2xl overflow-hidden flex flex-col md:flex-row shadow-lg">
                        <div className="md:w-1/3 h-48 md:h-auto relative">
                          <img 
                            className="w-full h-full object-cover transition-transform duration-700 hover:scale-105" 
                            src="https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&q=80&w=2070" 
                            alt="News"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex items-end p-6 md:hidden">
                            <span className="text-white font-bold text-[10px] uppercase tracking-widest">NOTÍCIAS INTERNAS</span>
                          </div>
                        </div>
                        <div className="p-6 md:p-8 md:w-2/3">
                          <span className="hidden md:inline-block font-bold text-[10px] text-outline uppercase tracking-widest mb-3">NOTÍCIAS INTERNAS</span>
                          <h4 className="text-xl md:text-2xl font-bold text-deep-navy mb-4 leading-tight">Simpósio Anual de Tecnologia: Evolução do Ultrassom 2024</h4>
                          <p className="text-on-surface-variant text-sm mb-8 leading-relaxed">
                            Estamos convidando toda a equipe de engenharia para participar do próximo simpósio, onde revelaremos avanços em tecnologia de transdutores.
                          </p>
                          <div className="flex items-center gap-6">
                            <button className="bg-primary-container text-on-primary-container font-bold text-sm px-6 py-3 rounded-xl hover:bg-primary hover:text-white transition-all active-scale shadow-sm">
                              Ler Anúncio
                            </button>
                            <span className="text-outline text-xs font-medium">24 de Out, 2023</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}

                {currentView === "ai" && (
                  <motion.div
                    key="ai"
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.98 }}
                    className="flex-1 flex flex-col px-margin-mobile md:px-margin-desktop py-4 max-w-5xl mx-auto w-full h-[calc(100vh-200px)] md:h-[calc(100vh-100px)]"
                  >
                    <div className="flex-1 bg-white rounded-3xl shadow-xl border border-border-subtle flex flex-col overflow-hidden">
                      {/* Chat Header */}
                      <div className="p-4 border-b border-border-subtle bg-gray-50 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center text-white">
                            <Bot className="w-5 h-5" />
                          </div>
                          <div>
                            <h2 className="font-bold text-sm text-deep-navy">Assistente de RH</h2>
                            <div className="flex items-center gap-1.5">
                              <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                              <span className="text-[10px] font-bold text-gray-500 uppercase tracking-tight">Especialista CLT & Políticas</span>
                            </div>
                          </div>
                        </div>
                        <button 
                          onClick={() => setMessages([{ role: "model", text: "Em que posso ajudar?" }])}
                          className="p-2 hover:bg-gray-200 rounded-full transition-colors text-outline"
                        >
                          <Plus className="w-5 h-5 rotate-45" />
                        </button>
                      </div>

                      {/* Messages Area */}
                      <div 
                        ref={scrollRef}
                        className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6 bg-[#fdfdfd]"
                      >
                        <AnimatePresence initial={false}>
                          {messages.map((m, i) => (
                            <motion.div
                              key={i}
                              initial={{ opacity: 0, y: 10 }}
                              animate={{ opacity: 1, y: 0 }}
                              className={cn(
                                "flex items-start gap-3",
                                m.role === "user" ? "flex-row-reverse" : "flex-row"
                              )}
                            >
                              <div className={cn(
                                "w-8 h-8 rounded-lg flex items-center justify-center shrink-0 shadow-sm",
                                m.role === "user" ? "bg-gray-100" : "bg-deep-navy"
                              )}>
                                {m.role === "user" ? <User className="w-4 h-4 text-gray-600" /> : <Bot className="w-4 h-4 text-white" />}
                              </div>
                              <div className={cn(
                                "max-w-[85%] md:max-w-[75%] p-4 rounded-2xl text-sm md:text-base leading-relaxed shadow-sm",
                                m.role === "user" 
                                  ? "bg-secondary text-white rounded-tr-none" 
                                  : "bg-white border border-border-subtle text-on-surface rounded-tl-none"
                              )}>
                                <div className={cn("markdown-body prose prose-sm max-w-none", m.role === "user" ? "text-white prose-invert" : "text-on-surface")}>
                                  <ReactMarkdown>{m.text}</ReactMarkdown>
                                </div>
                              </div>
                            </motion.div>
                          ))}
                        </AnimatePresence>
                        {isLoading && (
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-lg bg-deep-navy flex items-center justify-center">
                              <Bot className="w-4 h-4 text-white" />
                            </div>
                            <div className="bg-white border border-border-subtle p-3 rounded-xl rounded-tl-none shadow-sm">
                              <Loader2 className="w-4 h-4 animate-spin text-secondary" />
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Input area */}
                      <div className="p-4 md:p-6 bg-white border-t border-border-subtle">
                        <div className="flex gap-2 mb-4 overflow-x-auto pb-2 scrollbar-hide">
                          {SUGGESTIONS.slice(1).map(s => (
                            <button 
                              key={s}
                              onClick={() => handleSend(s)}
                              className="whitespace-nowrap px-4 py-1.5 bg-gray-50 hover:bg-secondary hover:text-white border border-border-subtle rounded-full text-xs font-semibold transition-all shadow-sm"
                            >
                              {s}
                            </button>
                          ))}
                        </div>
                        <form 
                          onSubmit={(e) => { e.preventDefault(); handleSend(); }}
                          className="relative"
                        >
                          <input
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            placeholder="Descreva sua dúvida detalhadamente..."
                            className="w-full pl-5 pr-14 py-4 bg-gray-50 border border-border-subtle focus:border-secondary focus:bg-white rounded-2xl text-sm outline-none transition-all shadow-inner"
                          />
                          <button
                            disabled={isLoading || !input.trim()}
                            className="absolute right-2 top-1/2 -translate-y-1/2 p-2.5 bg-secondary text-white rounded-xl hover:bg-deep-navy transition-all disabled:opacity-30 active:scale-95 shadow-md"
                          >
                            <Send className="w-5 h-5" />
                          </button>
                        </form>
                        <p className="mt-3 text-[10px] text-outline font-bold uppercase text-center tracking-widest flex items-center justify-center gap-2">
                          <Info className="w-3 h-3" /> Orientação geral • Sujeito a análise do RH presencial
                        </p>
                      </div>
                    </div>
                  </motion.div>
                )}

                {currentView === "docs" && (
                  <motion.div
                    key="docs"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="flex-1 px-margin-mobile md:px-margin-desktop py-8 max-w-5xl mx-auto w-full"
                  >
                    <div className="flex items-center justify-between mb-8">
                      <h2 className="text-3xl font-bold text-deep-navy">Documentos</h2>
                      <button className="flex items-center gap-2 bg-primary text-white px-4 py-2 rounded-xl text-sm font-bold shadow-md hover:bg-deep-navy transition-all active-scale">
                        <Plus className="w-4 h-4" /> Novo Envio
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                      {["Contrato de Trabalho", "Manual do Colaborador", "Políticas de Segurança", "Termos de Uso IT", "Código de Ética"].map(doc => (
                        <div key={doc} className="bg-white border border-border-subtle p-6 rounded-2xl shadow-lg hover:border-secondary transition-all group">
                          <div className="w-12 h-12 rounded-xl bg-surface-container flex items-center justify-center text-primary mb-4 group-hover:bg-secondary group-hover:text-white transition-colors">
                            <FolderOpen className="w-6 h-6" />
                          </div>
                          <h3 className="font-bold text-on-surface mb-1">{doc}</h3>
                          <p className="text-xs text-outline mb-4 font-medium uppercase tracking-wider">PDF • 2.4 MB</p>
                          <button className="text-secondary font-bold text-sm flex items-center gap-2 group-hover:translate-x-1 transition-transform">
                            Visualizar <ArrowRight className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </main>

            {/* BottomNavBar (Mobile Only) */}
            <nav className="md:hidden fixed bottom-0 w-full z-50 flex justify-around items-center h-20 px-4 bg-white border-t border-border-subtle shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.1)]">
              <button 
                onClick={() => setCurrentView("home")}
                className={cn(
                  "flex flex-col items-center justify-center w-16 h-12 rounded-2xl transition-all",
                  currentView === "home" ? "bg-secondary text-white" : "text-on-surface-variant"
                )}
              >
                <Home className="w-6 h-6" />
                <span className="text-[10px] font-bold mt-1 uppercase tracking-tighter">Início</span>
              </button>
              <button 
                onClick={() => setCurrentView("ai")}
                className={cn(
                  "flex flex-col items-center justify-center w-16 h-12 rounded-2xl transition-all",
                  currentView === "ai" ? "bg-secondary text-white" : "text-on-surface-variant"
                )}
              >
                <MessageSquare className="w-6 h-6" />
                <span className="text-[10px] font-bold mt-1 uppercase tracking-tighter">I.A.</span>
              </button>
              <button 
                onClick={() => setCurrentView("docs")}
                className={cn(
                  "flex flex-col items-center justify-center w-16 h-12 rounded-2xl transition-all",
                  currentView === "docs" ? "bg-secondary text-white" : "text-on-surface-variant"
                )}
              >
                <FolderOpen className="w-6 h-6" />
                <span className="text-[10px] font-bold mt-1 uppercase tracking-tighter">Docs</span>
              </button>
              <button className="flex flex-col items-center justify-center w-16 h-12 text-on-surface-variant">
                <User className="w-6 h-6" />
                <span className="text-[10px] font-bold mt-1 uppercase tracking-tighter">Perfil</span>
              </button>
            </nav>

            {/* FAB */}
            {currentView !== "ai" && (
              <button 
                onClick={() => setCurrentView("ai")}
                className="fixed right-6 bottom-24 md:bottom-10 w-14 h-14 bg-secondary text-white rounded-full flex items-center justify-center shadow-xl hover:shadow-2xl transition-all active-scale z-40 animate-bounce"
              >
                <Bot className="w-6 h-6" />
              </button>
            )}

            {/* Footer */}
            <footer className="hidden md:block py-8 bg-surface-white border-t border-border-subtle text-center">
              <p className="text-[10px] font-bold text-outline uppercase tracking-[0.3em]">
                © 2026 DEPARTAMENTO DE RH CORPORATIVO • DELTA ULTRASSONS S.A.
              </p>
            </footer>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

