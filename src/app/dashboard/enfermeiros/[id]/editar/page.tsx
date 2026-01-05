'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { useEnfermeiro, useUpdateEnfermeiro } from '@/hooks/useEnfermeiro';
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
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Header } from '@/components/Header';
import { UpdateEnfermeiroSchema } from '@/schemas/enfermeiro';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { LoadingSpinner } from '@/components/LoadingSpinner';
import { useEffect } from 'react';
import { formatCPF, formatTelefone } from '@/lib/utils';
import { Papeis, Sexo, RacaCor, Escolaridade } from '@/types';
import { RequireRole } from '@/components/RequireRole';

export default function EditarEnfermeiroPage() {
    const router = useRouter();
    const params = useParams();
    const id = params.id as string;

    const { data: enfermeiro, isLoading } = useEnfermeiro(id);
    const updateEnfermeiro = useUpdateEnfermeiro();

    const form = useForm<z.infer<typeof UpdateEnfermeiroSchema>>({
        resolver: zodResolver(UpdateEnfermeiroSchema),
        defaultValues: {
            nome: '',
            telefone: '',
            email: '',
            coren: '',
            dataNascimento: '',
            dataContratacao: '',
            sexo: undefined,
            racaCor: undefined,
            escolaridade: undefined,
            endereco: {
                logradouro: '',
                numero: '',
                bairro: '',
                cidade: '',
                estado: '',
                cep: '',
            },
        },
    });

    useEffect(() => {
        if (enfermeiro) {
            form.reset({
                nome: enfermeiro.nome || '',
                telefone: enfermeiro.telefone || '',
                email: enfermeiro.email || '',
                coren: enfermeiro.registroProfissional || '',
                dataNascimento: enfermeiro.dataNascimento
                    ? new Date(enfermeiro.dataNascimento).toISOString().split('T')[0]
                    : '',
                dataContratacao: enfermeiro.dataContratacao
                    ? new Date(enfermeiro.dataContratacao).toISOString().split('T')[0]
                    : '',
                sexo: enfermeiro.sexo ?? undefined,
                racaCor: enfermeiro.racaCor ?? undefined,
                escolaridade: enfermeiro.escolaridade ?? undefined,
                endereco: {
                    logradouro: enfermeiro.endereco?.logradouro || '',
                    numero: enfermeiro.endereco?.numero || '',
                    bairro: enfermeiro.endereco?.bairro || '',
                    cidade: enfermeiro.endereco?.cidade || '',
                    estado: enfermeiro.endereco?.estado || '',
                    cep: enfermeiro.endereco?.cep || '',
                },
            });
        }
    }, [enfermeiro, form]);

    function onSubmit(values: z.infer<typeof UpdateEnfermeiroSchema>) {
        updateEnfermeiro.mutate(
            { id, data: values },
            {
                onSuccess: () => {
                    toast.success('Enfermeiro atualizado com sucesso!');
                    router.push(`/dashboard/enfermeiros/${id}`);
                },
                onError: (error: any) => {
                    toast.error(error.message || 'Erro ao atualizar enfermeiro');
                },
            }
        );
    }

    if (isLoading) return <LoadingSpinner />;

    if (!enfermeiro) {
        return (
            <div className="space-y-10 pb-12">
                <Header title="Enfermeiro não encontrado" />
                <Card className="border-red-200 bg-red-50">
                    <CardContent className="pt-10 text-center">
                        <p className="text-xl mb-8">O enfermeiro solicitado não foi encontrado.</p>
                        <Link href="/dashboard/enfermeiros">
                            <Button variant="outline" size="lg">Voltar</Button>
                        </Link>
                    </CardContent>
                </Card>
            </div>
        );
    }

    return (
        <RequireRole allowedRoles={[Papeis.ADMINISTRADOR_PRINCIPAL]}>
            <div className="space-y-8 pb-12">
                <Header
                    title={`Editar Enfermeiro: ${enfermeiro.nome}`}
                    description="Administrador pode alterar todos os dados pessoais e profissionais"
                    actionLabel="Voltar"
                    actionHref={`/dashboard/enfermeiros/${id}`}
                />

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Dados imutáveis */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-lg">Dados Imutáveis</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4 text-sm">
                            <div>
                                <p className="text-muted-foreground">CPF</p>
                                <p className="font-mono text-base">{formatCPF(enfermeiro.cpf)}</p>
                            </div>
                            <div>
                                <p className="text-muted-foreground">CNS</p>
                                <p className="font-mono text-base">{enfermeiro.cns}</p>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Formulário editável */}
                    <div className="lg:col-span-2">
                        <Card className="shadow-xl">
                            <CardHeader>
                                <CardTitle className="text-2xl">Editar Todos os Dados</CardTitle>
                            </CardHeader>
                            <CardContent className="pt-6">
                                <Form {...form}>
                                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                            <FormField control={form.control} name="nome" render={({ field }) => (
                                                <FormItem><FormLabel>Nome completo</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                                            )} />

                                            <FormField control={form.control} name="dataNascimento" render={({ field }) => (
                                                <FormItem><FormLabel>Data de Nascimento</FormLabel><FormControl><Input type="date" {...field} /></FormControl><FormMessage /></FormItem>
                                            )} />

                                            {/* Sexo com valor antigo */}
                                            <FormField control={form.control} name="sexo" render={({ field }) => (
                                                <FormItem>
                                                    <div className="space-y-1">
                                                        <FormLabel>Sexo</FormLabel>
                                                        {enfermeiro.sexo && !Object.values(Sexo).includes(enfermeiro.sexo as Sexo) ? (
                                                            <p className="text-sm text-amber-600 font-medium">
                                                                Valor atual (antigo): <span className="italic">{enfermeiro.sexo}</span>
                                                            </p>
                                                        ) : enfermeiro.sexo ? (
                                                            <p className="text-sm text-muted-foreground">
                                                                Valor atual: {enfermeiro.sexo.charAt(0) + enfermeiro.sexo.slice(1).toLowerCase()}
                                                            </p>
                                                        ) : null}
                                                    </div>
                                                    <Select value={field.value ?? undefined} onValueChange={field.onChange}>
                                                        <FormControl><SelectTrigger><SelectValue placeholder="Selecione o sexo" /></SelectTrigger></FormControl>
                                                        <SelectContent>
                                                            <SelectItem value={Sexo.MASCULINO}>Masculino</SelectItem>
                                                            <SelectItem value={Sexo.FEMININO}>Feminino</SelectItem>
                                                            <SelectItem value={Sexo.OUTRO}>Outro</SelectItem>
                                                        </SelectContent>
                                                    </Select>
                                                    <p className="text-xs text-muted-foreground mt-1">
                                                        Selecione o sexo atualizado.
                                                    </p>
                                                    <FormMessage />
                                                </FormItem>
                                            )} />

                                            {/* Raça/Cor */}
                                            <FormField control={form.control} name="racaCor" render={({ field }) => (
                                                <FormItem>
                                                    <div className="space-y-1">
                                                        <FormLabel>Raça/Cor</FormLabel>
                                                        {enfermeiro.racaCor && !Object.values(RacaCor).includes(enfermeiro.racaCor as RacaCor) ? (
                                                            <p className="text-sm text-amber-600 font-medium">
                                                                Valor atual (antigo): <span className="italic">{enfermeiro.racaCor}</span>
                                                            </p>
                                                        ) : enfermeiro.racaCor ? (
                                                            <p className="text-sm text-muted-foreground">
                                                                Valor atual: {enfermeiro.racaCor.charAt(0) + enfermeiro.racaCor.slice(1).toLowerCase()}
                                                            </p>
                                                        ) : null}
                                                    </div>
                                                    <Select value={field.value ?? undefined} onValueChange={field.onChange}>
                                                        <FormControl><SelectTrigger><SelectValue placeholder="Selecione" /></SelectTrigger></FormControl>
                                                        <SelectContent>
                                                            <SelectItem value={RacaCor.BRANCA}>Branca</SelectItem>
                                                            <SelectItem value={RacaCor.PRETA}>Preta</SelectItem>
                                                            <SelectItem value={RacaCor.PARDA}>Parda</SelectItem>
                                                            <SelectItem value={RacaCor.AMARELA}>Amarela</SelectItem>
                                                            <SelectItem value={RacaCor.INDIGENA}>Indígena</SelectItem>
                                                            <SelectItem value={RacaCor.NAO_DECLARADO}>Não declarado</SelectItem>
                                                        </SelectContent>
                                                    </Select>
                                                    <p className="text-xs text-muted-foreground mt-1">
                                                        Selecione conforme padrão atual do SUS.
                                                    </p>
                                                    <FormMessage />
                                                </FormItem>
                                            )} />

                                            {/* Escolaridade */}
                                            <FormField control={form.control} name="escolaridade" render={({ field }) => (
                                                <FormItem>
                                                    <div className="space-y-1">
                                                        <FormLabel>Escolaridade</FormLabel>
                                                        {enfermeiro.escolaridade && !Object.values(Escolaridade).includes(enfermeiro.escolaridade as Escolaridade) ? (
                                                            <p className="text-sm text-amber-600 font-medium">
                                                                Valor atual (antigo): <span className="italic">{enfermeiro.escolaridade}</span>
                                                            </p>
                                                        ) : enfermeiro.escolaridade ? (
                                                            <p className="text-sm text-muted-foreground">
                                                                Valor atual: {enfermeiro.escolaridade.charAt(0) + enfermeiro.escolaridade.slice(1).toLowerCase()}
                                                            </p>
                                                        ) : null}
                                                    </div>
                                                    <Select value={field.value ?? undefined} onValueChange={field.onChange}>
                                                        <FormControl><SelectTrigger><SelectValue placeholder="Selecione" /></SelectTrigger></FormControl>
                                                        <SelectContent>
                                                            <SelectItem value={Escolaridade.SEM_ESCOLARIDADE}>Sem escolaridade</SelectItem>
                                                            <SelectItem value={Escolaridade.FUNDAMENTAL}>Fundamental</SelectItem>
                                                            <SelectItem value={Escolaridade.MEDIO}>Médio</SelectItem>
                                                            <SelectItem value={Escolaridade.SUPERIOR}>Superior</SelectItem>
                                                            <SelectItem value={Escolaridade.POS_GRADUACAO}>Pós-graduação</SelectItem>
                                                        </SelectContent>
                                                    </Select>
                                                    <p className="text-xs text-muted-foreground mt-1">
                                                        Selecione o nível atualizado.
                                                    </p>
                                                    <FormMessage />
                                                </FormItem>
                                            )} />

                                            <FormField control={form.control} name="telefone" render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>Telefone</FormLabel>
                                                    <FormControl>
                                                        <Input
                                                            placeholder="(00) 00000-0000"
                                                            value={formatTelefone(field.value || '')}
                                                            onChange={(e) => {
                                                                const nums = e.target.value.replace(/\D/g, '').slice(0, 11);
                                                                field.onChange(nums);
                                                            }}
                                                        />
                                                    </FormControl>
                                                    <FormMessage />
                                                </FormItem>
                                            )} />

                                            <FormField control={form.control} name="email" render={({ field }) => (
                                                <FormItem><FormLabel>Email</FormLabel><FormControl><Input type="email" {...field} /></FormControl><FormMessage /></FormItem>
                                            )} />

                                            <FormField control={form.control} name="coren" render={({ field }) => (
                                                <FormItem><FormLabel>COREN</FormLabel><FormControl><Input placeholder="Ex: 123456-ENF" {...field} /></FormControl><FormMessage /></FormItem>
                                            )} />

                                            <FormField control={form.control} name="dataContratacao" render={({ field }) => (
                                                <FormItem><FormLabel>Data de Contratação</FormLabel><FormControl><Input type="date" {...field} /></FormControl><FormMessage /></FormItem>
                                            )} />
                                        </div>

                                        {/* Endereço */}
                                        <div className="pt-8 border-t space-y-6">
                                            <h3 className="text-xl font-semibold">Endereço</h3>
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                                <FormField control={form.control} name="endereco.logradouro" render={({ field }) => (
                                                    <FormItem><FormLabel>Logradouro</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                                                )} />
                                                <FormField control={form.control} name="endereco.numero" render={({ field }) => (
                                                    <FormItem><FormLabel>Número</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                                                )} />
                                                <FormField control={form.control} name="endereco.bairro" render={({ field }) => (
                                                    <FormItem><FormLabel>Bairro</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                                                )} />
                                                <FormField control={form.control} name="endereco.cidade" render={({ field }) => (
                                                    <FormItem><FormLabel>Cidade</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                                                )} />
                                                <FormField control={form.control} name="endereco.estado" render={({ field }) => (
                                                    <FormItem><FormLabel>Estado (UF)</FormLabel><FormControl><Input maxLength={2} {...field} /></FormControl><FormMessage /></FormItem>
                                                )} />
                                                <FormField control={form.control} name="endereco.cep" render={({ field }) => (
                                                    <FormItem><FormLabel>CEP</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                                                )} />
                                            </div>
                                        </div>

                                        <div className="flex justify-end gap-4 pt-8">
                                            <Link href={`/dashboard/enfermeiros/${id}`}>
                                                <Button type="button" variant="outline" size="lg">Cancelar</Button>
                                            </Link>
                                            <Button type="submit" size="lg" disabled={updateEnfermeiro.isPending}>
                                                {updateEnfermeiro.isPending ? 'Salvando...' : 'Salvar Alterações'}
                                            </Button>
                                        </div>
                                    </form>
                                </Form>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </RequireRole>
    );
}