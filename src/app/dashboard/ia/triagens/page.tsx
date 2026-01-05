// src/app/dashboard/ia/triagens/page.tsx
'use client';

import { useState } from 'react';
import { useUnidadesSaude } from '@/hooks/useUnidadeSaude';
import { useGerarTriagens } from '@/hooks/useIA';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Header } from '@/components/Header';
import { Badge } from '@/components/ui/badge';
import { Activity, CheckCircle2 } from 'lucide-react';
import { RequireRole } from '@/components/RequireRole';
import { Papeis } from '@/types';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

interface RelatorioTriagem {
    resumo_executivo: {
        risco: 'Baixo' | 'Moderado' | 'Alto';
        conclusao: string;
        periodo: string;
    };
    indicadores: {
        casos_respiratorios: number;
        consultas_totais: number;
        percentual: number;
        confiabilidade: 'alta' | 'media' | 'baixa';
    };
    recomendacoes: string[];
    conteudo_completo: string;
}

function isRelatorioTriagemResponse(obj: any): obj is { sucesso: boolean; relatorio: RelatorioTriagem } {
    return obj && typeof obj === 'object' && 'sucesso' in obj && 'relatorio' in obj && obj.relatorio?.conteudo_completo;
}

export default function TriagensUnidadePage() {
    const [unidadeId, setUnidadeId] = useState<string | undefined>(undefined);
    const { data: unidades } = useUnidadesSaude();
    const { mutate: gerarTriagens, data: resposta, isPending } = useGerarTriagens();

    const relatorio = isRelatorioTriagemResponse(resposta) && resposta.sucesso ? resposta.relatorio : null;

    const riscoCor = relatorio?.resumo_executivo.risco === 'Alto'
        ? 'text-red-600 bg-red-50'
        : relatorio?.resumo_executivo.risco === 'Moderado'
            ? 'text-orange-600 bg-orange-50'
            : 'text-green-600 bg-green-50';

    const confiabilidadeCor = relatorio?.indicadores.confiabilidade === 'alta'
        ? 'bg-green-100 text-green-800'
        : relatorio?.indicadores.confiabilidade === 'media'
            ? 'bg-yellow-100 text-yellow-800'
            : 'bg-red-100 text-red-800';

    const handleGerar = () => {
        if (!unidadeId) {
            toast.error('Selecione uma unidade de saúde');
            return;
        }
        gerarTriagens(unidadeId, {
            onSuccess: () => toast.success('Relatório gerado com sucesso!'),
            onError: (err: Error) => toast.error(`Erro: ${err.message}`),
        });
    };

    return (
        <RequireRole allowedRoles={[Papeis.ADMINISTRADOR_PRINCIPAL, Papeis.MEDICO]}>
            <div className="space-y-10 py-8 max-w-6xl mx-auto">
                <Header
                    title="Análise de Triagens por Unidade"
                    description="Avaliação de risco de sobrecarga e distribuição de gravidade"
                    actionLabel="Voltar"
                    actionHref="/dashboard/ia"
                />

                {/* Formulário */}
                <Card className="shadow-xl">
                    <CardHeader className="bg-gradient-to-r from-green-50 to-white">
                        <CardTitle className="text-2xl flex items-center gap-3 text-green-900">
                            <Activity className="h-8 w-8" />
                            Gerar Análise de Triagens
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="pt-8 space-y-8">
                        <div>
                            <label className="block text-sm font-medium mb-2">Unidade de Saúde</label>
                            <Select onValueChange={setUnidadeId} value={unidadeId}>
                                <SelectTrigger className="w-full md:w-96">
                                    <SelectValue placeholder="Selecione a unidade" />
                                </SelectTrigger>
                                <SelectContent>
                                    {unidades?.map((u) => (
                                        <SelectItem key={u.id} value={u.id}>{u.nome}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="text-center">
                            <Button onClick={handleGerar} disabled={isPending} size="lg" className="px-16 bg-green-600 hover:bg-green-700">
                                {isPending ? 'Gerando...' : 'Gerar Análise'}
                            </Button>
                        </div>
                    </CardContent>
                </Card>

                {/* Relatório */}
                {relatorio && (
                    <div className="space-y-10">
                        {/* Cabeçalho */}
                        <div className="flex items-center gap-8 bg-gradient-to-r from-green-50 to-white p-8 rounded-2xl shadow-xl border-l-8 border-green-500">
                            <div className={`p-6 rounded-full ${riscoCor} shadow-2xl`}>
                                <Activity className={`w-20 h-20 ${riscoCor.split(' ')[0]}`} />
                            </div>
                            <div>
                                <h1 className="text-4xl font-bold text-gray-900">
                                    Análise de Triagens – {relatorio.resumo_executivo.periodo}
                                </h1>
                                <p className="text-xl text-muted-foreground mt-3">
                                    Gerado em: {new Date().toLocaleString('pt-BR')}
                                </p>
                            </div>
                        </div>

                        {/* Resumo Executivo */}
                        <Card className="shadow-xl">
                            <CardHeader>
                                <CardTitle className="text-3xl text-purple-900">Resumo Executivo</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-6">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-xl">
                                    <div className="flex items-center gap-4">
                                        <span className="font-semibold">Risco:</span>
                                        <Badge className={`text-xl px-6 py-3 ${riscoCor}`}>{relatorio.resumo_executivo.risco}</Badge>
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <span className="font-semibold">Período:</span>
                                        <span className="text-xl">{relatorio.resumo_executivo.periodo}</span>
                                    </div>
                                </div>
                                <div className="p-6 bg-purple-50 rounded-xl">
                                    <p className="text-2xl font-medium text-gray-800">
                                        {relatorio.resumo_executivo.conclusao}
                                    </p>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Indicadores */}
                        <Card className="shadow-xl">
                            <CardHeader>
                                <CardTitle className="text-3xl">Indicadores Chave</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
                                    <div className="text-center p-6 bg-red-50 rounded-xl">
                                        <p className="text-sm text-muted-foreground">Casos Respiratórios</p>
                                        <p className="text-5xl font-bold text-red-600">{relatorio.indicadores.casos_respiratorios}</p>
                                    </div>
                                    <div className="text-center p-6 bg-gray-50 rounded-xl">
                                        <p className="text-sm text-muted-foreground">Consultas Totais</p>
                                        <p className="text-5xl font-bold text-gray-900">{relatorio.indicadores.consultas_totais}</p>
                                    </div>
                                    <div className="text-center p-6 bg-orange-50 rounded-xl">
                                        <p className="text-sm text-muted-foreground">Percentual</p>
                                        <p className="text-5xl font-bold text-orange-600">{relatorio.indicadores.percentual}%</p>
                                    </div>
                                    <div className="text-center p-6 bg-yellow-50 rounded-xl">
                                        <p className="text-sm text-muted-foreground">Confiabilidade</p>
                                        <Badge className={`text-xl px-6 py-3 ${confiabilidadeCor}`}>
                                            {relatorio.indicadores.confiabilidade}
                                        </Badge>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Recomendações */}
                        <Card className="shadow-xl">
                            <CardHeader>
                                <CardTitle className="text-3xl flex items-center gap-3">
                                    <CheckCircle2 className="h-10 w-10 text-green-600" />
                                    Recomendações Prioritárias
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-5">
                                    {relatorio.recomendacoes.map((rec, i) => (
                                        <div key={i} className="flex items-start gap-4 p-5 bg-green-50 rounded-xl border-l-4 border-green-500">
                                            <CheckCircle2 className="h-7 w-7 text-green-600 mt-0.5 flex-shrink-0" />
                                            <p className="text-lg text-gray-800">{rec}</p>
                                        </div>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>

                        {/* Análise Técnica Completa - SIMPLES E LEGÍVEL */}
                        <Card className="shadow-xl">
                            <CardHeader className="bg-gray-900 text-white">
                                <CardTitle className="text-3xl">Análise Técnica Completa</CardTitle>
                            </CardHeader>
                            <CardContent className="p-10 bg-gray-50">
                                <div className="bg-white rounded-2xl shadow-inner p-10 prose prose-lg max-w-none">
                                    <ReactMarkdown remarkPlugins={[remarkGfm]}>
                                        {relatorio.conteudo_completo}
                                    </ReactMarkdown>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                )}
            </div>
        </RequireRole>
    );
}