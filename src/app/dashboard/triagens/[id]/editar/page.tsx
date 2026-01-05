// src/app/dashboard/triagens/[id]/editar/page.tsx
'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { useTriagem, useUpdateTriagem } from '@/hooks/useTriagem';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Header } from '@/components/Header';
import { UpdateTriagemSchema } from '@/schemas/triagem';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { LoadingSpinner } from '@/components/LoadingSpinner';
import { useEffect } from 'react';
import { formatDate } from '@/lib/utils';
import { Papeis } from '@/types';
import { RequireRole } from '@/components/RequireRole';

export default function EditarTriagemPage() {
    const router = useRouter();
    const params = useParams();
    const id = params.id as string;

    const { data: triagem, isLoading } = useTriagem(id);
    const updateTriagem = useUpdateTriagem();

    const form = useForm<z.infer<typeof UpdateTriagemSchema>>({
        resolver: zodResolver(UpdateTriagemSchema),
        defaultValues: {
            queixaPrincipal: '',
            nivelGravidade: undefined,
            sinaisVitais: {
                pressaoArterialSistolica: undefined,
                pressaoArterialDiastolica: undefined,
                frequenciaCardiaca: undefined,
                frequenciaRespiratoria: undefined,
                temperatura: undefined,
                saturacaoOxigenio: undefined,
                nivelDor: undefined,
                estadoConsciente: undefined,
            },
        },
    });

    useEffect(() => {
        if (triagem) {
            form.reset({
                queixaPrincipal: triagem.queixa_principal || '',
                nivelGravidade: triagem.nivel_gravidade,
                sinaisVitais: {
                    pressaoArterialSistolica: triagem.sinais_vitais?.pressaoArterialSistolica,
                    pressaoArterialDiastolica: triagem.sinais_vitais?.pressaoArterialDiastolica,
                    frequenciaCardiaca: triagem.sinais_vitais?.frequenciaCardiaca,
                    frequenciaRespiratoria: triagem.sinais_vitais?.frequenciaRespiratoria,
                    temperatura: triagem.sinais_vitais?.temperatura,
                    saturacaoOxigenio: triagem.sinais_vitais?.saturacaoOxigenio,
                    nivelDor: triagem.sinais_vitais?.nivelDor,
                    estadoConsciente: triagem.sinais_vitais?.estadoConsciente,
                },
            });
        }
    }, [triagem, form]);

    function onSubmit(values: z.infer<typeof UpdateTriagemSchema>) {
        updateTriagem.mutate(
            { id, data: values },
            {
                onSuccess: () => {
                    toast.success('Triagem atualizada com sucesso!');
                    router.push(`/dashboard/triagens/${id}`);
                },
                onError: (error: any) => {
                    toast.error(error.message || 'Erro ao atualizar triagem');
                },
            }
        );
    }

    if (isLoading) return <LoadingSpinner />;

    if (!triagem) {
        return (
            <RequireRole allowedRoles={[Papeis.ENFERMEIRO]}>
            <div className="space-y-10 pb-12">
                <Header title="Triagem não encontrada" />
                <Card className="border-red-200 bg-red-50">
                    <CardContent className="pt-10 text-center">
                        <p className="text-xl mb-8">A triagem solicitada não foi encontrada.</p>
                        <Link href="/dashboard/triagens">
                            <Button variant="outline" size="lg">Voltar para triagens</Button>
                        </Link>
                    </CardContent>
                </Card>
            </div>
            </RequireRole>
        );
    }

    const getRiscoBadge = (risco: string) => {
        const variants: Record<string, string> = {
            VERMELHO: 'bg-red-600',
            LARANJA: 'bg-orange-600',
            AMARELO: 'bg-yellow-600',
            VERDE: 'bg-green-600',
            AZUL: 'bg-blue-600',
        };
        return <Badge className={`${variants[risco] || 'bg-gray-600'} text-white font-medium px-3 py-1`}>{risco.replace('_', ' ')}</Badge>;
    };

    return (
        <RequireRole allowedRoles={[Papeis.ENFERMEIRO]}>
            <div className="space-y-8 pb-12">
                <Header
                    title="Editar Triagem"
                    description={`Paciente: ${triagem.paciente_nome} • Enfermeiro: ${triagem.enfermeiro_nome} • ${formatDate(triagem.createdAt)}`}
                    actionLabel="Voltar"
                    actionHref={`/dashboard/triagens/${id}`}
                />

                <Card className="shadow-xl">
                    <CardHeader>
                        <CardTitle className="text-2xl flex items-center justify-between">
                            Triagem de Enfermagem
                            {getRiscoBadge(triagem.nivel_gravidade)}
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="pt-6">
                        {/* Informações fixas */}
                        <div className="mb-8 space-y-3 text-sm">
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 py-3 px-4 bg-muted/40 rounded-lg">
                                <div>
                                    <p className="text-muted-foreground">Paciente</p>
                                    <p className="font-medium">{triagem.paciente_nome}</p>
                                </div>
                                <div>
                                    <p className="text-muted-foreground">Enfermeiro</p>
                                    <p className="font-medium">{triagem.enfermeiro_nome}</p>
                                </div>
                                <div>
                                    <p className="text-muted-foreground">Data da Triagem</p>
                                    <p className="font-medium">{formatDate(triagem.createdAt!)}</p>
                                </div>
                            </div>
                        </div>

                        <Form {...form}>
                            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                                <FormField
                                    control={form.control}
                                    name="queixaPrincipal"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Queixa Principal</FormLabel>
                                            <FormControl>
                                                <Textarea
                                                    placeholder="Descreva o motivo da procura, sintomas principais, duração..."
                                                    className="min-h-32"
                                                    {...field}
                                                />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <div className="pt-6 border-t">
                                    <h3 className="text-xl font-semibold mb-6">Sinais Vitais</h3>
                                    <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                                        <FormField
                                            control={form.control}
                                            name="sinaisVitais.pressaoArterialSistolica"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>PA Sistólica (mmHg)</FormLabel>
                                                    <FormControl>
                                                        <Input type="number" placeholder="120" {...field} value={field.value ?? ''} onChange={(e) => field.onChange(e.target.value ? Number(e.target.value) : undefined)} />
                                                    </FormControl>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                        <FormField
                                            control={form.control}
                                            name="sinaisVitais.pressaoArterialDiastolica"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>PA Diastólica (mmHg)</FormLabel>
                                                    <FormControl>
                                                        <Input type="number" placeholder="80" {...field} value={field.value ?? ''} onChange={(e) => field.onChange(e.target.value ? Number(e.target.value) : undefined)} />
                                                    </FormControl>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                        <FormField
                                            control={form.control}
                                            name="sinaisVitais.frequenciaCardiaca"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>Freq. Cardíaca (bpm)</FormLabel>
                                                    <FormControl>
                                                        <Input type="number" placeholder="80" {...field} value={field.value ?? ''} onChange={(e) => field.onChange(e.target.value ? Number(e.target.value) : undefined)} />
                                                    </FormControl>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                        <FormField
                                            control={form.control}
                                            name="sinaisVitais.frequenciaRespiratoria"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>Freq. Respiratória (irpm)</FormLabel>
                                                    <FormControl>
                                                        <Input type="number" placeholder="16" {...field} value={field.value ?? ''} onChange={(e) => field.onChange(e.target.value ? Number(e.target.value) : undefined)} />
                                                    </FormControl>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                        <FormField
                                            control={form.control}
                                            name="sinaisVitais.temperatura"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>Temperatura (°C)</FormLabel>
                                                    <FormControl>
                                                        <Input type="number" step="0.1" placeholder="36.6" {...field} value={field.value ?? ''} onChange={(e) => field.onChange(e.target.value ? Number(e.target.value) : undefined)} />
                                                    </FormControl>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                        <FormField
                                            control={form.control}
                                            name="sinaisVitais.saturacaoOxigenio"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>Saturação O₂ (%)</FormLabel>
                                                    <FormControl>
                                                        <Input type="number" placeholder="98" {...field} value={field.value ?? ''} onChange={(e) => field.onChange(e.target.value ? Number(e.target.value) : undefined)} />
                                                    </FormControl>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                        <FormField
                                            control={form.control}
                                            name="sinaisVitais.nivelDor"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>Nível de Dor (0-10)</FormLabel>
                                                    <FormControl>
                                                        <Input type="number" min="0" max="10" placeholder="5" {...field} value={field.value ?? ''} onChange={(e) => field.onChange(e.target.value ? Number(e.target.value) : undefined)} />
                                                    </FormControl>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                        <FormField
                                            control={form.control}
                                            name="sinaisVitais.estadoConsciente"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>Estado Consciente</FormLabel>
                                                    <Select onValueChange={(value) => field.onChange(value === 'true')} value={field.value?.toString()}>
                                                        <FormControl>
                                                            <SelectTrigger>
                                                                <SelectValue placeholder="Selecione" />
                                                            </SelectTrigger>
                                                        </FormControl>
                                                        <SelectContent>
                                                            <SelectItem value="true">Consciente</SelectItem>
                                                            <SelectItem value="false">Inconsciente</SelectItem>
                                                        </SelectContent>
                                                    </Select>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                    </div>
                                </div>

                                <div className="flex justify-end gap-4 pt-8">
                                    <Link href={`/dashboard/triagens/${id}`}>
                                        <Button type="button" variant="outline" size="lg">
                                            Cancelar
                                        </Button>
                                    </Link>
                                    <Button
                                        type="submit"
                                        size="lg"
                                        disabled={updateTriagem.isPending}
                                    >
                                        {updateTriagem.isPending ? 'Salvando...' : 'Salvar Alterações'}
                                    </Button>
                                </div>
                            </form>
                        </Form>
                    </CardContent>
                </Card>
            </div>
        </RequireRole>
    );
}