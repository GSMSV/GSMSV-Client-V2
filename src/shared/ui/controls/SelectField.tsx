import { useId, useState } from 'react';
import styled from 'styled-components';
import { font } from '../../theme';
import { Octicon } from '../icons';
import { AnchoredField, FieldLabel, FieldMessage } from './Field';

export interface SelectOption {
  value: string;
  label: string;
  caption?: string;
  disabled?: boolean;
}

export interface SelectFieldProps {
  label?: string;
  value?: string;
  defaultValue?: string;
  options: SelectOption[];
  placeholder?: string;
  error?: string;
  disabled?: boolean;
  onChange?: (value: string) => void;
}

export interface ComboboxProps extends SelectFieldProps {
  value?: string;
  onInputChange?: (query: string) => void;
}

const Trigger = styled.div<{ $invalid: boolean; $disabled: boolean }>`
  position: relative;
  display: flex;
  width: 100%;
  min-width: 0;
  height: ${({ theme }) => theme.size.control}px;
  align-items: center;
  justify-content: space-between;
  gap: ${({ theme }) => theme.space[8]}px;
  padding: 0 ${({ theme }) => theme.space[16]}px;
  border: ${({ theme, $invalid }) =>
    $invalid ? `1px solid ${theme.colors.danger}` : `1px solid ${theme.colors.border}`};
  border-radius: ${({ theme }) => theme.radii.base}px;
  color: ${({ theme }) => theme.colors.text};
  background: ${({ theme }) => theme.colors.field};
  font: inherit;
  text-align: left;
  cursor: ${({ $disabled }) => ($disabled ? 'not-allowed' : 'pointer')};
  opacity: ${({ $disabled }) => ($disabled ? 0.65 : 1)};

  &:hover:not(:has(select:disabled)) {
    border-color: ${({ theme, $invalid }) => ($invalid ? theme.colors.danger : theme.colors.faint)};
  }

  &:has(select:focus-visible), &:has(select:open) {
    border: 2px solid ${({ theme, $invalid }) => ($invalid ? theme.colors.danger : theme.colors.primary)};
  }

  &:has(select:open) svg { transform: rotate(180deg); }
`;

const ValueText = styled.span<{ $placeholder: boolean }>`
  overflow: hidden;
  color: ${({ theme, $placeholder }) => ($placeholder ? theme.colors.faint : theme.colors.text)};
  ${font('bodySmall')}
  text-overflow: ellipsis;
  white-space: nowrap;
`;

const Caret = styled.span`
  display: inline-block;
  width: 16px;
  height: 16px;
  flex: 0 0 16px;
  color: ${({ theme }) => theme.colors.muted};

  & > svg {
    display: block;
  }
`;

// 선택과 키보드 조작은 네이티브 select에 맡기고 닫힌 상태의 글자와 아이콘만 따로 그린다.
const NativeSelect = styled.select`
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  opacity: 0;
  cursor: inherit;
`;

function getOptionLabel(options: SelectOption[], value?: string) {
  return options.find((option) => option.value === value)?.label;
}

export function SelectField({
  label,
  value,
  defaultValue,
  options,
  placeholder = '선택하세요',
  error,
  disabled = false,
  onChange,
}: SelectFieldProps) {
  const id = useId();
  const [internalValue, setInternalValue] = useState(defaultValue);
  const selected = value ?? internalValue;
  const selectedLabel = getOptionLabel(options, selected);

  return (
    <AnchoredField>
      {label && <FieldLabel htmlFor={id}>{label}</FieldLabel>}
      <Trigger $invalid={Boolean(error)} $disabled={disabled}>
        <ValueText aria-hidden="true" $placeholder={!selectedLabel}>{selectedLabel ?? placeholder}</ValueText>
        <Caret aria-hidden="true"><Octicon name="chevron-down" size={16} /></Caret>
        <NativeSelect
          id={id}
          value={selectedLabel === undefined ? '' : selected}
          disabled={disabled}
          aria-label={label ? undefined : placeholder}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          onChange={event => {
            const next = event.currentTarget.value;
            if (value === undefined) setInternalValue(next);
            onChange?.(next);
          }}
        >
          {!options.some(option => option.value === '') && <option value="" disabled hidden>{placeholder}</option>}
          {options.map(option => (
            <option key={option.value} value={option.value} disabled={option.disabled}>
              {option.caption ? `${option.label} · ${option.caption}` : option.label}
            </option>
          ))}
        </NativeSelect>
      </Trigger>
      {error && <FieldMessage id={`${id}-error`} as="span" $error role="alert">{error}</FieldMessage>}
    </AnchoredField>
  );
}

const ComboControl = styled.div<{ $invalid: boolean; $disabled: boolean }>`
  box-sizing: border-box;
  display: flex;
  width: 100%;
  min-width: 0;
  height: ${({ theme }) => theme.size.control}px;
  align-items: center;
  gap: ${({ theme }) => theme.space[8]}px;
  padding: 0 ${({ theme }) => theme.space[16]}px;
  border: ${({ theme, $invalid }) =>
    $invalid ? `1px solid ${theme.colors.danger}` : `1px solid ${theme.colors.border}`};
  border-radius: ${({ theme }) => theme.radii.base}px;
  color: ${({ theme }) => theme.colors.muted};
  background: ${({ theme }) => theme.colors.field};
  opacity: ${({ $disabled }) => ($disabled ? 0.65 : 1)};

  &:focus-within {
    border: 2px solid ${({ theme, $invalid }) => ($invalid ? theme.colors.danger : theme.colors.primary)};
  }
`;

const ComboIcon = styled.span<{ $open?: boolean }>`
  display: inline-flex;
  width: 16px;
  height: 16px;
  flex: 0 0 16px;
  align-items: center;
  justify-content: center;
  color: ${({ theme }) => theme.colors.muted};
  transform: rotate(${({ $open }) => ($open ? '180deg' : '0deg')});
  transition: transform 120ms ease;
`;

const ComboInput = styled.input`
  box-sizing: border-box;
  width: auto;
  flex: 1 1 auto;
  min-width: 0;
  height: 100%;
  padding: 0;
  border: 0;
  outline: none;
  color: ${({ theme }) => theme.colors.text};
  background: transparent;
  font-family: ${({ theme }) => theme.typography.bodySmall.family}, sans-serif;
  font-size: ${({ theme }) => theme.typography.bodySmall.size}px;

  &:focus { outline: none; }
  &::-webkit-calendar-picker-indicator { display: none !important; }

  &::placeholder {
    color: ${({ theme }) => theme.colors.faint};
    opacity: 1;
  }

  &:disabled {
    cursor: not-allowed;
    opacity: 0.65;
  }
`;

export function Combobox({
  label,
  value,
  defaultValue,
  options,
  placeholder = '이름이나 이메일로 검색',
  error,
  disabled = false,
  onChange,
  onInputChange,
}: ComboboxProps) {
  const id = useId();
  const listId = `${id}-suggestions`;
  const [internalValue, setInternalValue] = useState(defaultValue ?? '');
  const [query, setQuery] = useState<string | null>(null);
  const selected = value ?? internalValue;
  const displayValue = getOptionLabel(options, selected) ?? selected;

  return (
    <AnchoredField>
      {label && <FieldLabel htmlFor={id}>{label}</FieldLabel>}
      <ComboControl $invalid={Boolean(error)} $disabled={disabled}>
        <ComboIcon aria-hidden="true"><Octicon name="search" size={16} /></ComboIcon>
        <ComboInput
          id={id}
          list={listId}
          value={query ?? displayValue}
          placeholder={placeholder}
          disabled={disabled}
          aria-label={label ? undefined : placeholder}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          onFocus={event => {
            setQuery('');
            event.currentTarget.select();
          }}
          onBlur={() => setQuery(null)}
          onKeyDown={event => {
            if (event.key === 'Escape') setQuery(null);
          }}
          onChange={event => {
            const next = event.currentTarget.value;
            setQuery(next);
            onInputChange?.(next);
            const match = options.find(option => !option.disabled && option.label === next);
            if (!match) return;
            if (value === undefined) setInternalValue(match.value);
            onChange?.(match.value);
          }}
        />
        <datalist id={listId}>
          {options.map(option => (
            <option key={option.value} value={option.label} disabled={option.disabled}>{option.caption ?? option.label}</option>
          ))}
        </datalist>
        <ComboIcon $open={query !== null} aria-hidden="true"><Octicon name="chevron-down" size={16} /></ComboIcon>
      </ComboControl>
      {error && <FieldMessage id={`${id}-error`} as="span" $error role="alert">{error}</FieldMessage>}
    </AnchoredField>
  );
}
