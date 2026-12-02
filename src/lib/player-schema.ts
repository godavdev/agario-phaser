import { z } from 'zod'

import { MAX_NAME_LENGTH } from '../game/constants'

const nameSchema = z
  .string()
  .trim()
  .min(1, 'El nombre es obligatorio')
  .max(MAX_NAME_LENGTH, `El nombre debe tener ${MAX_NAME_LENGTH} caracteres como máximo`)



export const playerSchema = z.object({ name: nameSchema })


