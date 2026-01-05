'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { useMedico, useUpdateMedico } from '@/hooks/useMedico';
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
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Header } from '@/components/Header';
import { UpdateMedicoSchema } from '@/schemas/medico';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { LoadingSpinner } from '@/components/LoadingSpinner';
import { useEffect } from 'react';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Papeis, Sexo, RacaCor, Escolaridade } from '@/types';
import { RequireRole } from '@/components/RequireRole';
import { formatCPF, formatTelefone } from '@/lib/utils';

export default function EditarMedicoPage() {
    const router = useRouter();
    const params = useParams();
    const id = params.id as string;

    const { data: medico, isLoading: isLoadingMedico } = useMedico(id);
    const updateMedico = useUpdateMedico();

    const form = useForm<z.infer<typeof UpdateMedicoSchema>>({
        resolver: zodResolver(UpdateMedicoSchema),
        defaultValues: {
            nome: '',
            telefone: '',
            email: '',
            crm: '',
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
        if (medico) {
            form.reset({
                nome: medico.nome || '',
                telefone: medico.telefone || '',
                email: medico.email || '',
                crm: medico.registroProfissional || '',
                dataNascimento: medico.dataNascimento
                    ? new Date(medico.dataNascimento).toISOString().split('T')[0]
                    : '',
                dataContratacao: medico.dataContratacao
                    ? new Date(medico.dataContratacao).toISOString().split('T')[0]
                    : '',
                sexo: medico.sexo ?? undefined,
                racaCor: medico.racaCor ?? undefined,
                escolaridade: medico.escolaridade ?? undefined,
                endereco: {
                    logradouro: medico.endereco?.logradouro || '',
                    numero: medico.endereco?.numero || '',
                    bairro: medico.endereco?.bairro || '',
                    cidade: medico.endereco?.cidade || '',
                    estado: medico.endereco?.estado || '',
                    cep: medico.endereco?.cep || '',
                },
            });
        }
    }, [medico, form]);

    function onSubmit(values: z.infer<typeof UpdateMedicoSchema>) {
        updateMedico.mutate(
            { id, data: values },
            {
                onSuccess: () => {
                    toast.success('Médico atualizado com sucesso!');
                    router.push(`/dashboard/medicos/${id}`);
                },
                onError: (error: any) => {
                    toast.error(error.message || 'Erro ao atualizar médico');
                },
            }
        );
    }

    if (isLoadingMedico) return <LoadingSpinner />;

    if (!medico) {
        return (
            <RequireRole allowedRoles={[Papeis.ADMINISTRADOR_PRINCIPAL]}>
            <div className="space-y-10 pb-12">
                <Header title="Médico não encontrado" />
                <Card className="border-red-200 bg-red-50">
                    <CardContent className="pt-10 text-center">
                        <p className="text-xl mb-8">O médico solicitado não foi encontrado.</p>
                        <Link href="/dashboard/medicos">
                            <Button variant="outline" size="lg">Voltar</Button>
                        </Link>
                    </CardContent>
                </Card>
            </div>
            </RequireRole>
        );
    }

    return (
        <RequireRole allowedRoles={[Papeis.ADMINISTRADOR_PRINCIPAL]}>
            <div className="space-y-8 pb-12">
                <Header
                    title={`Editar Médico: ${medico.nome}`}
                    description="Administrador pode alterar todos os dados pessoais e profissionais"
                    actionLabel="Voltar"
                    actionHref={`/dashboard/medicos/${id}`}
                />

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Dados imutáveis (somente leitura) */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-lg">Dados Imutáveis</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4 text-sm">
                            <div>
                                <p className="text-muted-foreground">CPF</p>
                                <p className="font-mono text-base">{formatCPF(medico.cpf)}</p>
                            </div>
                            <div>
                                <p className="text-muted-foreground">CNS</p>
                                <p className="font-mono text-base">{medico.cns}</p>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Formulário completo */}
                    <div className="lg:col-span-2">
                        <Card className="shadow-xl">
                            <CardHeader>
                                <CardTitle className="text-2xl">Editar Todos os Dados</CardTitle>
                            </CardHeader>
                            <CardContent className="pt-6">
                                <Form {...form}>
                                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                                        {/* Dados pessoais */}
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                            <FormField control={form.control} name="nome" render={({ field }) => (
                                                <FormItem><FormLabel>Nome completo</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                                            )} />

                                            <FormField control={form.control} name="dataNascimento" render={({ field }) => (
                                                <FormItem><FormLabel>Data de Nascimento</FormLabel><FormControl><Input type="date" {...field} /></FormControl><FormMessage /></FormItem>
                                            )} />

                                            <FormField
                                                control={form.control}
                                                name="sexo"
                                                render={({ field }) => (
                                                    <FormItem>
                                                        <div className="space-y-1">
                                                            <FormLabel>Sexo</FormLabel>

                                                            {medico.sexo && !Object.values(Sexo).includes(medico.sexo as Sexo) ? (
                                                                <p className="text-sm text-amber-600 font-medium">
                                                                    Valor atual (antigo): <span className="italic">{medico.sexo}</span>
                                                                </p>
                                                            ) : medico.sexo ? (
                                                                <p className="text-sm text-muted-foreground">
                                                                    Valor atual: {medico.sexo.charAt(0) + medico.sexo.slice(1).toLowerCase()}
                                                                </p>
                                                            ) : null}
                                                        </div>

                                                        <Select
                                                            value={field.value ?? undefined}
                                                            onValueChange={field.onChange}
                                                        >
                                                            <FormControl>
                                                                <SelectTrigger>
                                                                    <SelectValue placeholder="Selecione o sexo" />
                                                                </SelectTrigger>
                                                            </FormControl>

                                                            <SelectContent>
                                                                <SelectItem value={Sexo.MASCULINO}>Masculino</SelectItem>
                                                                <SelectItem value={Sexo.FEMININO}>Feminino</SelectItem>
                                                                <SelectItem value={Sexo.OUTRO}>Outro</SelectItem>
                                                            </SelectContent>
                                                        </Select>

                                                        <p className="text-xs text-muted-foreground mt-1">
                                                            Selecione o sexo atualizado. O valor anterior é mostrado acima.
                                                        </p>

                                                        <FormMessage />
                                                    </FormItem>
                                                )}
                                            />

                                            <FormField
                                                control={form.control}
                                                name="racaCor"
                                                render={({ field }) => (
                                                    <FormItem>
                                                        <div className="space-y-1">
                                                            <FormLabel>Raça/Cor</FormLabel>

                                                            {medico.racaCor && !Object.values(RacaCor).includes(medico.racaCor as RacaCor) ? (
                                                                <p className="text-sm text-amber-600 font-medium">
                                                                    Valor atual (antigo): <span className="italic">{medico.racaCor}</span>
                                                                </p>
                                                            ) : medico.racaCor ? (
                                                                <p className="text-sm text-muted-foreground">
                                                                    Valor atual: {medico.racaCor.charAt(0) + medico.racaCor.slice(1).toLowerCase()}
                                                                </p>
                                                            ) : null}
                                                        </div>

                                                        <Select value={field.value ?? undefined} onValueChange={field.onChange}>
                                                            <FormControl>
                                                                <SelectTrigger>
                                                                    <SelectValue placeholder="Selecione a raça/cor" />
                                                                </SelectTrigger>
                                                            </FormControl>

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
                                                            Selecione a opção correta conforme o padrão atual.
                                                        </p>

                                                        <FormMessage />
                                                    </FormItem>
                                                )}
                                            />

                                            <FormField
                                                control={form.control}
                                                name="escolaridade"
                                                render={({ field }) => (
                                                    <FormItem>
                                                        <div className="space-y-1">
                                                            <FormLabel>Escolaridade</FormLabel>

                                                            {medico.escolaridade && !Object.values(Escolaridade).includes(medico.escolaridade as Escolaridade) ? (
                                                                <p className="text-sm text-amber-600 font-medium">
                                                                    Valor atual (antigo): <span className="italic">{medico.escolaridade}</span>
                                                                </p>
                                                            ) : medico.escolaridade ? (
                                                                <p className="text-sm text-muted-foreground">
                                                                    Valor atual: {medico.escolaridade.charAt(0) + medico.escolaridade.slice(1).toLowerCase()}
                                                                </p>
                                                            ) : null}
                                                        </div>

                                                        <Select value={field.value ?? undefined} onValueChange={field.onChange}>
                                                            <FormControl>
                                                                <SelectTrigger>
                                                                    <SelectValue placeholder="Selecione a escolaridade" />
                                                                </SelectTrigger>
                                                            </FormControl>

                                                            <SelectContent>
                                                                <SelectItem value={Escolaridade.SEM_ESCOLARIDADE}>Sem escolaridade</SelectItem>
                                                                <SelectItem value={Escolaridade.FUNDAMENTAL}>Fundamental</SelectItem>
                                                                <SelectItem value={Escolaridade.MEDIO}>Médio</SelectItem>
                                                                <SelectItem value={Escolaridade.SUPERIOR}>Superior</SelectItem>
                                                                <SelectItem value={Escolaridade.POS_GRADUACAO}>Pós-graduação</SelectItem>
                                                            </SelectContent>
                                                        </Select>

                                                        <p className="text-xs text-muted-foreground mt-1">
                                                            Selecione o nível de escolaridade atualizado.
                                                        </p>

                                                        <FormMessage />
                                                    </FormItem>
                                                )}
                                            />

                                            <FormField control={form.control} name="telefone" render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>Telefone</FormLabel>
                                                    <FormControl>
                                                        <Input
                                                            placeholder="(61) 98888-7777"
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

                                            <FormField control={form.control} name="crm" render={({ field }) => (
                                                <FormItem><FormLabel>CRM</FormLabel><FormControl><Input placeholder="45678-DF" {...field} /></FormControl><FormMessage /></FormItem>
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
                                            <Link href={`/dashboard/medicos/${id}`}>
                                                <Button type="button" variant="outline" size="lg">Cancelar</Button>
                                            </Link>
                                            <Button type="submit" size="lg" disabled={updateMedico.isPending}>
                                                {updateMedico.isPending ? 'Salvando...' : 'Salvar Todas as Alterações'}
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