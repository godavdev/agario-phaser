import { zodResolver } from '@hookform/resolvers/zod'
import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { Gamepad2, Shuffle } from 'lucide-react'
import { useState } from 'react'
import { Controller, useForm } from 'react-hook-form'

import { Button } from '@/components/ui/button'
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Separator } from '@/components/ui/separator'

import {
  MAX_NAME_LENGTH,
  RANDOM_NAME_SUFFIX_MIN,
  RANDOM_NAME_SUFFIX_RANGE,
  RANDOM_NAMES,
} from '../game/constants'
import { playerSchema } from '#/lib/player-schema'

export const Route = createFileRoute('/')({ component: Home })

function getRandomName() {
  const base = RANDOM_NAMES[Math.floor(Math.random() * RANDOM_NAMES.length)]
  const suffix =
    Math.floor(Math.random() * RANDOM_NAME_SUFFIX_RANGE) + RANDOM_NAME_SUFFIX_MIN

  return `${base}${suffix}`
}

function Home() {
  const navigate = useNavigate()
  const [defaultName] = useState(getRandomName)

  const form = useForm({
    resolver: zodResolver(playerSchema),
    defaultValues: { name: '' },
  })


  const onSubmit = form.handleSubmit((data) => {
    navigate({ to: '/game', search: data })
  })

  const fillRandomName = () => {
    form.setValue('name', getRandomName(), {
      shouldValidate: true,
      shouldDirty: true,
    })
  }



  return (
    <main className="flex min-h-screen items-center justify-center bg-muted/30 p-4">
      <div className="w-full max-w-sm space-y-6 rounded-2xl border bg-card p-6 text-card-foreground shadow-sm">
        <div className="space-y-2 text-center">
          <div className="mx-auto flex size-12 items-center justify-center rounded-xl bg-primary text-primary-foreground">
            <Gamepad2 className="size-6" />
          </div>
          <h1 className="text-2xl font-semibold tracking-tight">Agario</h1>
          <p className="text-sm text-muted-foreground">
            Ingresa tu nombre de jugador para comenzar.
          </p>
        </div>

        <Separator />

        <form onSubmit={onSubmit} noValidate className="space-y-5">
          <FieldGroup>
            <Controller
              name="name"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={field.name}>Nombre del jugador</FieldLabel>
                  <Input
                    {...field}
                    id={field.name}
                    placeholder={defaultName}
                    autoComplete="nickname"
                    aria-invalid={fieldState.invalid}
                    aria-describedby={
                      fieldState.invalid
                        ? `${field.name}-error`
                        : `${field.name}-description`
                    }
                  />
                  <FieldDescription id={`${field.name}-description`}>
                    Hasta {MAX_NAME_LENGTH} caracteres. Si lo dejas vacío, se usará {defaultName}.
                  </FieldDescription>
                  {fieldState.invalid && (
                    <FieldError id={`${field.name}-error`} errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
          </FieldGroup>

          <Field orientation="horizontal">
            <Button type="submit" className="flex-1">
              Entrar al juego
            </Button>
            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={fillRandomName}
              aria-label="Generar nombre aleatorio"
              title="Generar nombre aleatorio"
            >
              <Shuffle />
            </Button>
          </Field>
        </form>
      </div>
    </main>
  )
}
