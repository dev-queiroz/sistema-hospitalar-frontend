// src/schemas/enfermeiro.ts
import { z } from 'zod';
import { Escolaridade, RacaCor, Sexo } from '@/types';

const EnderecoSchema = z.object({
    logradouro: z.string().min(1).optional(),
    numero: z.string().min(1).optional(),
    bairro: z.string().min(1).optional(),
    cidade: z.string().min(1).optional(),
    estado: z.string().length(2).optional(),
    cep: z.string().regex(/^\d{8}$/).optional(),
    complemento: z.string().optional(),
});

export const CreateEnfermeiroSchema = z.object({
    nome: z.string().min(3),
    cpf: z.string().regex(/^\d{11}$/),
    cns: z.string().regex(/^\d{15}$/),
    dataNascimento: z.string().date(),
    sexo: z.nativeEnum(Sexo),
    racaCor: z.nativeEnum(RacaCor),
    escolaridade: z.nativeEnum(Escolaridade),
    endereco: EnderecoSchema.omit({ complemento: true }).extend({ complemento: z.string().optional() }),
    telefone: z.string().regex(/^\d{10,11}$/),
    email: z.string().email(),
    senha: z.string().min(8, 'Senha deve ter pelo menos 8 caracteres'),
    coren: z.string().regex(/^\d{6}-[A-Z]{2}$/, 'COREN inválido (ex: 123456-SP)'),
    dataContratacao: z.string().date().optional().default(new Date().toISOString().split('T')[0]),
});

export const UpdateEnfermeiroSchema = z.object({
    nome: z.string().min(3).optional(),
    telefone: z.string().regex(/^\d{10,11}$/).optional(),
    email: z.string().email().optional(),
    coren: z.string().regex(/^\d{6}-[A-Z]{2}$/).optional(),
    dataNascimento: z.string().date().optional(),
    dataContratacao: z.string().date().optional(),
    sexo: z.nativeEnum(Sexo).optional(),
    racaCor: z.nativeEnum(RacaCor).optional(),
    escolaridade: z.nativeEnum(Escolaridade).optional(),
    endereco: EnderecoSchema.optional(),
});

export type CreateEnfermeiroInput = z.infer<typeof CreateEnfermeiroSchema>;
export type UpdateEnfermeiroInput = z.infer<typeof UpdateEnfermeiroSchema>;