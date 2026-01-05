// src/app/dashboard/ia/surto/page.tsx
'use client';

import { useState } from 'react';
import { useUnidadesSaude } from '@/hooks/useUnidadeSaude';
import { useGerarSurto } from '@/hooks/useIA';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Header } from '@/components/Header';
import { Badge } from '@/components/ui/badge';
import { AlertTriangle, CheckCircle2 } from 'lucide-react';
import { RequireRole } from '@/components/RequireRole';
import { Papeis } from '@/types';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

interface RelatorioSurto {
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

function isRelatorioSurtoResponse(
    obj: any
): obj is { sucesso: boolean; relatorio: RelatorioSurto } {
    return (
        obj &&
        typeof obj === 'object' &&
        'sucesso' in obj &&
        'relatorio' in obj &&
        obj.relatorio &&
        typeof obj.relatorio === 'object' &&
        'conteudo_completo' in obj.relatorio
    );
}

export default function SurtoPage() {
    const [unidadeId, setUnidadeId] = useState<string | undefined>(undefined);
    const { data: unidades } = useUnidadesSaude();
    const { mutate: gerarSurto, data: resposta, isPending } = useGerarSurto();

    const relatorio = isRelatorioSurtoResponse(resposta) && resposta.sucesso ? resposta.relatorio : null;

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
        gerarSurto(unidadeId ?? undefined, {
            onSuccess: () => toast.success('Relatório gerado com sucesso!'),
            onError: (err: Error) => toast.error(`Erro: ${err.message}`),
        });
    };

    return (
        <RequireRole allowedRoles={[Papeis.ADMINISTRADOR_PRINCIPAL, Papeis.MEDICO]}>
            <div className="space-y-10 py-8 max-w-6xl mx-auto">
                <Header
                    title="Relatório de Surto Respiratório"
                    description="Análise epidemiológica com indicadores, risco e recomendações"
                    actionLabel="Voltar"
                    actionHref="/dashboard/ia"
                />

                {/* Formulário de geração */}
                <Card className="shadow-xl">
                    <CardHeader>
                        <CardTitle className="text-2xl flex items-center gap-3">
                            <AlertTriangle className="h-8 w-8 text-red-600" />
                            Gerar Novo Relatório
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-8">
                        <div>
                            <label className="block text-sm font-medium mb-2">
                                Unidade de Saúde (opcional)
                            </label>
                            <Select onValueChange={setUnidadeId} value={unidadeId}>
                                <SelectTrigger className="w-full md:w-96">
                                    <SelectValue placeholder="Todas as unidades (global)" />
                                </SelectTrigger>
                                <SelectContent>
                                    {unidades?.map((u) => (
                                        <SelectItem key={u.id} value={u.id}>
                                            {u.nome}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="text-center">
                            <Button
                                onClick={handleGerar}
                                disabled={isPending}
                                size="lg"
                                className="px-16 bg-red-600 hover:bg-red-700"
                            >
                                {isPending ? 'Gerando relatório...' : 'Gerar Relatório de Surto'}
                            </Button>
                        </div>
                    </CardContent>
                </Card>

                {/* Relatório Gerado */}
                {relatorio && (
                    <Card className="border-l-4 border-red-500 shadow-2xl bg-white">
                        <CardHeader className="pb-8">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-6">
                                    <div className={`p-5 rounded-full ${riscoCor} shadow-lg`}>
                                        <AlertTriangle className={`w-14 h-14 ${riscoCor.split(' ')[0]}`} />
                                    </div>
                                    <div>
                                        <CardTitle className="text-4xl font-bold text-gray-900">
                                            Análise Epidemiológica – {relatorio.resumo_executivo.periodo}
                                        </CardTitle>
                                        <p className="text-lg text-muted-foreground mt-2">
                                            Gerado em: {new Date().toLocaleString('pt-BR')}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </CardHeader>

                        <CardContent className="space-y-10">
                            {/* Resumo Executivo */}
                            <Card className="border-purple-200 bg-purple-50/60 shadow-md">
                                <CardHeader>
                                    <CardTitle className="text-2xl text-purple-900 flex items-center gap-2">
                                        📊 Resumo Executivo
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-6 pt-6">
                                    <div className="flex items-center gap-6">
                                        <div className="flex-1">
                                            <span className="text-lg font-semibold text-gray-700">Nível de Risco:</span>
                                            <Badge className={`text-lg px-4 py-2 ml-3 ${riscoCor}`}>
                                                {relatorio.resumo_executivo.risco}
                                            </Badge>
                                        </div>
                                        <div className="flex-1">
                                            <span className="text-lg font-semibold text-gray-700">Período:</span>
                                            <span className="ml-2 text-lg font-medium text-purple-800">
                                                {relatorio.resumo_executivo.periodo}
                                            </span>
                                        </div>
                                    </div>
                                    <div className="border-l-4 border-purple-300 pl-6 py-4 bg-purple-50 rounded-r-lg">
                                        <p className="text-xl font-semibold text-gray-800 leading-relaxed">
                                            {relatorio.resumo_executivo.conclusao}
                                        </p>
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Indicadores */}
                            <Card className="shadow-md">
                                <CardHeader>
                                    <CardTitle className="text-2xl text-gray-900 flex items-center gap-2">
                                        📈 Indicadores Chave
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="pt-6">
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                                        <Card className="border border-gray-200 hover:shadow-md transition-shadow">
                                            <CardHeader className="pb-3">
                                                <CardTitle className="text-sm font-medium text-gray-600">
                                                    Casos Respiratórios
                                                </CardTitle>
                                            </CardHeader>
                                            <CardContent>
                                                <div className="text-4xl font-bold text-red-600">
                                                    {relatorio.indicadores.casos_respiratorios}
                                                </div>
                                            </CardContent>
                                        </Card>

                                        <Card className="border border-gray-200 hover:shadow-md transition-shadow">
                                            <CardHeader className="pb-3">
                                                <CardTitle className="text-sm font-medium text-gray-600">
                                                    Consultas Totais
                                                </CardTitle>
                                            </CardHeader>
                                            <CardContent>
                                                <div className="text-4xl font-bold text-gray-900">
                                                    {relatorio.indicadores.consultas_totais}
                                                </div>
                                            </CardContent>
                                        </Card>

                                        <Card className="border border-gray-200 hover:shadow-md transition-shadow">
                                            <CardHeader className="pb-3">
                                                <CardTitle className="text-sm font-medium text-gray-600">
                                                    Percentual
                                                </CardTitle>
                                            </CardHeader>
                                            <CardContent>
                                                <div className="text-4xl font-bold text-orange-600">
                                                    {relatorio.indicadores.percentual}%
                                                </div>
                                            </CardContent>
                                        </Card>

                                        <Card className="border border-gray-200 hover:shadow-md transition-shadow">
                                            <CardHeader className="pb-3">
                                                <CardTitle className="text-sm font-medium text-gray-600">
                                                    Confiabilidade
                                                </CardTitle>
                                            </CardHeader>
                                            <CardContent>
                                                <Badge className={`px-4 py-2 text-lg ${confiabilidadeCor}`}>
                                                    {relatorio.indicadores.confiabilidade}
                                                </Badge>
                                            </CardContent>
                                        </Card>
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Recomendações */}
                            <Card className="shadow-md">
                                <CardHeader>
                                    <CardTitle className="text-2xl text-gray-900 flex items-center gap-2">
                                        ⚡ Recomendações Prioritárias
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="pt-6">
                                    <div className="space-y-4">
                                        {relatorio.recomendacoes.map((rec, index) => (
                                            <div
                                                key={index}
                                                className="flex items-start gap-4 p-4 bg-gray-50 rounded-xl border-l-4 border-l-red-400 hover:bg-gray-100 transition-colors"
                                            >
                                                <CheckCircle2 className="h-6 w-6 text-red-600 flex-shrink-0 mt-0.5" />
                                                <p className="text-lg text-gray-800">{rec}</p>
                                            </div>
                                        ))}
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Análise Completa */}
                            <Card className="shadow-xl border-t-4 border-gray-300">
                                <CardHeader>
                                    <CardTitle className="text-3xl text-gray-900">
                                        📋 Análise Técnica Completa
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="prose prose-xl max-w-none
                                    prose-headings:text-gray-900 prose-headings:font-bold prose-headings:mt-8 prose-headings:mb-4
                                    prose-p:text-gray-700 prose-p:leading-relaxed
                                    prose-li:text-gray-700 prose-li:my-2
                                    prose-table:w-full prose-table:border prose-table:rounded-xl prose-table:overflow-hidden prose-table:shadow-md
                                    prose-th:bg-gray-100 prose-th:px-6 prose-th:py-4 prose-th:text-left prose-th:font-semibold
                                    prose-td:px-6 prose-td:py-4 prose-td:border-t prose-td:border-gray-200
                                    prose-blockquote:border-l-4 prose-blockquote:border-purple-400 prose-blockquote:bg-purple-50 prose-blockquote:p-6 prose-blockquote:italic
                                ">
                                        <ReactMarkdown remarkPlugins={[remarkGfm]}>
                                            {relatorio.conteudo_completo}
                                        </ReactMarkdown>
                                    </div>
                                </CardContent>
                            </Card>
                        </CardContent>
                    </Card>
                )}
            </div>
        </RequireRole>
    );
}