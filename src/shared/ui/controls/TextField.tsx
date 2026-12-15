import { useId, type InputHTMLAttributes } from 'react';
import styled, { css } from 'styled-components';
import { font } from '../../theme';
import { Field, FieldLabel, FieldMessage } from './Field';

export interface TextFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> {
  label?: string;
  hint?: string;
  error?: string;
  /** `subtle`: 라벨을 캡션 크기의 보조 색으로, 입력 칸 테두리를 포커스 전까지 숨긴다(삭제 확인 대화상자). */
  variant?: 'default' | 'subtle';
}

const SubtleLabel = styled(FieldLabel)`
  color: ${({ theme }) => theme.colors.muted};
  font-size: ${({ theme }) => theme.typography.caption.size}px;
  line-height: ${({ theme }) => theme.typography.caption.lineHeight}px;
`;

const FieldInput = styled.input<{ $invalid: boolean; $subtle: boolean }>`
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

  ${({ $subtle }) =>
    $subtle &&
    css`
      border-color: transparent;

      &:hover:not(:disabled):not(:focus) {
        border-color: transparent;
      }
    `}
`;

export function TextField({ id, label, hint, error, disabled, variant = 'default', 'aria-describedby': describedBy, ...props }: TextFieldProps) {
  const generatedId = useId();
  const inputId = id ?? `field-${generatedId}`;
  const messageId = `${inputId}-message`;
  const Label = variant === 'subtle' ? SubtleLabel : FieldLabel;
  const ariaDescribedBy = [describedBy, hint || error ? messageId : undefined].filter(Boolean).join(' ') || undefined;

  return (
    <Field>
      {label && <Label htmlFor={inputId}>{label}</Label>}
      <FieldInput
        {...props}
        id={inputId}
        disabled={disabled}
        $invalid={Boolean(error)}
        $subtle={variant === 'subtle'}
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
