import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import VirtualList from './VirtualList';

describe('VirtualList', () => {
  it('renders only the visible window of a long list', () => {
    const items = Array.from({ length: 100 }, (_, index) => `Item ${index}`);
    render(
      <VirtualList
        items={items}
        itemHeight={50}
        height={200}
        renderItem={(item) => <div>{item}</div>}
      />,
    );

    expect(screen.getByText('Item 0')).toBeTruthy();
    expect(screen.queryByText('Item 99')).toBeNull();
  });

  it('renders every item when the list is short', () => {
    render(
      <VirtualList
        items={['하나', '둘', '셋']}
        itemHeight={50}
        height={200}
        renderItem={(item) => <div>{item}</div>}
      />,
    );

    expect(screen.getByText('하나')).toBeTruthy();
    expect(screen.getByText('셋')).toBeTruthy();
  });

  it('exposes list semantics', () => {
    render(
      <VirtualList
        items={['가', '나']}
        itemHeight={50}
        height={200}
        ariaLabel="학생 목록"
        renderItem={(item) => <div>{item}</div>}
      />,
    );

    expect(screen.getByRole('list', { name: '학생 목록' })).toBeTruthy();
    expect(screen.getAllByRole('listitem')).toHaveLength(2);
  });
});
