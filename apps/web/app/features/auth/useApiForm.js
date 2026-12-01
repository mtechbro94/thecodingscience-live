import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ApiRequestError } from '~/lib/api';
import { ensureCsrf } from './session.js';

/**
 * react-hook-form wired to a shared zod schema, with API field errors mapped back onto inputs
 * and a top-level error message for everything else.
 * @param {import('zod').ZodType<any, any>} schema
 * @param {(values: any) => Promise<void>} onValid
 * @param {object} [defaultValues]
 */
export function useApiForm(schema, onValid, defaultValues) {
  const form = useForm({ resolver: zodResolver(schema), defaultValues });
  const [formError, setFormError] = useState('');

  const onSubmit = form.handleSubmit(async (values) => {
    setFormError('');
    try {
      await ensureCsrf();
      await onValid(values);
    } catch (err) {
      if (err instanceof ApiRequestError && err.fields) {
        for (const [name, messages] of Object.entries(err.fields)) form.setError(/** @type {any} */ (name), { message: messages[0] });
        if (!Object.keys(err.fields).some((f) => f in (form.getValues() ?? {}))) setFormError(err.message);
      } else {
        setFormError(err instanceof Error ? err.message : 'Something went wrong');
      }
    }
  });

  /** @param {string} name */
  const fieldError = (name) => /** @type {any} */ (form.formState.errors)[name]?.message;

  return { form, onSubmit, formError, fieldError, submitting: form.formState.isSubmitting };
}
