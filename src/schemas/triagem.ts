// src/schemas/triagem.ts
import { z } from 'zod';
import { NivelGravidade } from '@/types';

const SinaisVitaisSchema = z.object({
    pressaoArterialSistolica: z.number().int().positive().optional(),
    pressaoArterialDiastolica: z.number().int().positive().optional(),
    frequenciaCardiaca: z.number().int().positive().optional(),
    frequenciaRespiratoria: z.number().int().positive().optional(),
    temperatura: z.number().multipleOf(0.1).min(30).max(45).optional(),
    saturacaoOxigenio: z.number().min(0).max(100).optional(),
    nivelDor: z.number().int().min(0).max(10).optional(),
    estadoConsciente: z.boolean().optional(),
});

export const CreateTriagemSchema = z.object({
    pacienteId: z.string().uuid(),
    unidadeSaudeId: z.string().uuid(),
    enfermeiroId: z.string().uuid(),
    sinaisVitais: SinaisVitaisSchema,
    queixaPrincipal: z.string().min(3, 'Queixa principal deve ter pelo menos 3 caracteres'),
    nivelGravidade: z.nativeEnum(NivelGravidade).optional(),
});

export const UpdateTriagemSchema = z.object({
    queixaPrincipal: z.string().min(3).optional(),
    nivelGravidade: z.nativeEnum(NivelGravidade).optional(),
    sinaisVitais: SinaisVitaisSchema.partial().optional(),
});

export type CreateTriagemInput = z.infer<typeof CreateTriagemSchema>;
export type UpdateTriagemInput = z.infer<typeof UpdateTriagemSchema>;