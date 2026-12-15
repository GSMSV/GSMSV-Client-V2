import { useId, type InputHTMLAttributes } from 'react';
import styled, { css } from 'styled-components';

export interface TextFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> {
  label?: string;
  hint?: string;
  error?: string;
  /** `subtle`: 라벨을 캡션 크기의 보조 색으로, 입력 칸 테두리를 포커스 전까지 숨긴다(삭제 확인 대화상자). */
  variant?: 'default' | 'subtle';
}

const FieldGroup = styled.div`
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: ${({ theme }) => theme.space[8]}px;
`;

const FieldLabel = styled.label<{ $subtle: boolean }>`
  color: ${({ theme }) => theme.colors.text};
  font-family: ${({ theme }) => theme.typography.label.family}, sans-serif;
  font-size: ${({ theme }) => theme.typography.label.size}px;
  font-weight: ${({ theme }) => theme.typography.label.weight};
  line-height: ${({ theme }) => theme.typography.label.lineHeight}px;

  ${({ $subtle, theme }) =>
    $subtle &&
    css`
      color: ${theme.colors.muted};
      font-size: ${theme.typography.caption.size}px;
      line-height: ${theme.typography.caption.lineHeight}px;
    `}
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
  font-family: ${({ theme }) => theme.typography.bodySmall.family}, sans-serif;
  font-size: ${({ theme }) => theme.typography.bodySmall.size}px;
  font-weight: ${({ theme }) => theme.typography.bodySmall.weight};
  line-height: ${({ theme }) => theme.typography.bodySmall.lineHeight}px;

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

const FieldMessage = styled.p<{ $error: boolean }>`
  margin: 0;
  color: ${({ theme, $error }) => ($error ? theme.colors.danger : theme.colors.muted)};
  font-family: ${({ theme }) => theme.typography.caption.family}, sans-serif;
  font-size: ${({ theme }) => theme.typography.caption.size}px;
  font-weight: ${({ theme }) => theme.typography.caption.weight};
  line-height: ${({ theme }) => theme.typography.caption.lineHeight}px;
`;

export function TextField({ id, label, hint, error, disabled, variant = 'default', 'aria-describedby': describedBy, ...props }: TextFieldProps) {
  const generatedId = useId();
  const inputId = id ?? `field-${generatedId}`;
  const messageId = `${inputId}-message`;
  const ariaDescribedBy = [describedBy, hint || error ? messageId : undefined].filter(Boolean).join(' ') || undefined;

  return (
    <FieldGroup>
      {label && <FieldLabel htmlFor={inputId} $subtle={variant === 'subtle'}>{label}</FieldLabel>}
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
    </FieldGroup>
  );
}
