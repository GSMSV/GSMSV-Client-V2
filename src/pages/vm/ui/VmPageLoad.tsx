import { keyByOccurrence } from '../../../shared/lib';
import styled from 'styled-components';
import { ErrorCard, LoadingCard } from '../../../shared/ui/feedback';

export type VmPageLoadStatus = 'loading' | 'error' | 'ready';

export { useDemoPageLoad as useVmPageLoad } from '../../../widgets/student-shell';

const Rows = styled.div`
  display: flex;
  flex-direction: column;
  gap: 24px;
`;

const PlaceholderRow = styled.div<{ $columns: number }>`
  display: grid;
  grid-template-columns: repeat(${({ $columns }) => $columns}, minmax(0, 1fr));
  gap: 24px;

  @media (max-width: 760px) { grid-template-columns: 1fr; }
`;

const SizedError = styled(ErrorCard)<{ $height: number }>`
  width: 100%;
  height: ${({ $height }) => $height}px;
`;

/** 화면 본문 자리에 같은 크기의 로딩·오류 카드를 놓는다. 각 숫자는 카드 높이(px)이며 한 줄 배열이 한 행이다. */
export function VmPagePlaceholder({ status, rows, onRetry }: { status: Exclude<VmPageLoadStatus, 'ready'>; rows: number[][]; onRetry: () => void }) {
  return <Rows aria-busy={status === 'loading'}>
    {keyByOccurrence(rows).map(({ item: row, key: rowKey }) => <PlaceholderRow key={rowKey} $columns={row.length}>
      {keyByOccurrence<number>(row).map(({ item: height, key }) => status === 'loading'
        ? <LoadingCard key={key} height={height} />
        : <SizedError key={key} $height={height} size={height <= 150 ? 'compact' : 'default'} onRetry={onRetry} />)}
    </PlaceholderRow>)}
  </Rows>;
}
