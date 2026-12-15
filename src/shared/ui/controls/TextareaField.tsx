import { useId, type TextareaHTMLAttributes } from 'react';
import styled, { css } from 'styled-components';
import { font } from '../../theme';
import { Field, FieldLabel, FieldMessage } from './Field';

export interface TextareaFieldProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  hint?: string;
  error?: string;
}

const FieldTextarea = styled.textarea<{ $invalid: boolean }>`
  box-sizing: border-box;
  width: 100%;
  min-width: 0;
  min-height: 100px;
  padding: 12px;
  border: 1px solid ${({ theme, $invalid }) => $invalid ? theme.colors.danger : theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.base}px;
  outline: none;
  color: ${({ theme }) => theme.colors.text};
  background: ${({ theme }) => theme.colors.field};
  ${font('bodySmall')}
  resize: vertical;

  &:focus { border: 2px solid ${({ theme, $invalid }) => $invalid ? theme.colors.danger : theme.colors.primary}; }
  &:disabled { cursor: not-allowed; opacity: 0.65; }

  ${({ $invalid, theme }) => $invalid && css`
    &:focus { border-color: ${theme.colors.danger}; }
  `}
`;

export function TextareaField({ id, label, hint, error, disabled, 'aria-describedby': describedBy, ...props }: TextareaFieldProps) {
  const generatedId = useId();
  const inputId = id ?? `textarea-${generatedId}`;
  const messageId = `${inputId}-message`;
  const ariaDescribedBy = [describedBy, hint || error ? messageId : undefined].filter(Boolean).join(' ') || undefined;

  return <Field>
    {label && <FieldLabel htmlFor={inputId}>{label}</FieldLabel>}
    <FieldTextarea {...props} id={inputId} disabled={disabled} $invalid={Boolean(error)}
      aria-invalid={error ? 'true' : undefined}
      aria-describedby={ariaDescribedBy} />
    {(error || hint) && <FieldMessage as="span" id={messageId} $error={Boolean(error)} role={error ? 'alert' : undefined}>{error ?? hint}</FieldMessage>}
  </Field>;
}
