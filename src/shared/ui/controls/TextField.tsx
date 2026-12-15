import { useId, type InputHTMLAttributes } from 'react';
import styled, { css } from 'styled-components';
import { font } from '../../theme';
import { Field, FieldLabel, FieldMessage } from './Field';

export interface TextFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> {
  label?: string;
  hint?: string;
  error?: string;
}

const FieldInput = styled.input<{ $invalid: boolean }>`
  box-sizing: border-box;
  width: 100%;
  min-width: 0;
  height: ${({ theme }) => theme.size.control}px;
  padding: 0 ${({ theme }) => theme.space[16]}px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.base}px;
  outline: none;
  color: ${({ theme }) => theme.colors.text};
  background: ${({ theme }) => theme.colors.field};
  ${font('bodySmall')}

  &::placeholder {
    color: ${({ theme }) => theme.colors.faint};
    opacity: 1;
  }

  &:hover:not(:disabled):not(:focus) {
    border-color: ${({ theme }) => theme.colors.faint};
  }

  &:focus {
    border: 2px solid ${({ theme }) => theme.colors.primary};
  }

  ${({ $invalid, theme }) =>
    $invalid &&
    css`
      border-color: ${theme.colors.danger};

      &:focus {
        border-width: 2px;
        border-color: ${theme.colors.danger};
      }
    `}

  &:disabled {
    cursor: not-allowed;
    opacity: 0.65;
  }
`;

export function TextField({ id, label, hint, error, disabled, 'aria-describedby': describedBy, ...props }: TextFieldProps) {
  const generatedId = useId();
  const inputId = id ?? `field-${generatedId}`;
  const messageId = `${inputId}-message`;
  const ariaDescribedBy = [describedBy, hint || error ? messageId : undefined].filter(Boolean).join(' ') || undefined;

  return (
    <Field>
      {label && <FieldLabel htmlFor={inputId}>{label}</FieldLabel>}
      <FieldInput
        {...props}
        id={inputId}
        disabled={disabled}
        $invalid={Boolean(error)}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={ariaDescribedBy}
      />
      {(error || hint) && (
        <FieldMessage id={messageId} $error={Boolean(error)} role={error ? 'alert' : undefined}>
          {error ?? hint}
        </FieldMessage>
      )}
    </Field>
  );
}
