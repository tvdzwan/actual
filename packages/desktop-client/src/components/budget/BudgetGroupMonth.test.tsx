import type * as ThemeModule from '@actual-app/components/theme';
import { render, screen } from '@testing-library/react';
import { vi } from 'vitest';

import type * as TableModule from '#components/table';

import { ExpenseGroupMonth } from './envelope/EnvelopeBudgetComponents';
import { EnvelopeBudgetProvider } from './envelope/EnvelopeBudgetContext';
import { GroupMonth } from './tracking/TrackingBudgetComponents';
import { TrackingBudgetProvider } from './tracking/TrackingBudgetContext';

vi.mock('@actual-app/components/theme', async importOriginal => {
  const original = await importOriginal<typeof ThemeModule>();
  return {
    ...original,
    theme: {
      ...original.theme,
      budgetHeaderCurrentMonth: 'rgb(1, 2, 3)',
      budgetHeaderOtherMonth: 'rgb(4, 5, 6)',
    },
  };
});

vi.mock('#components/table', async importOriginal => {
  const original = await importOriginal<typeof TableModule>();
  return {
    ...original,
    SheetCell: ({ name }: { name: string }) => <div>{name}</div>,
  };
});

const group = { id: 'group', name: 'Group' };
const providerProps = {
  currentMonth: '2026-03',
  summaryCollapsed: false,
  onBudgetAction: vi.fn(),
  onToggleSummaryCollapse: vi.fn(),
};

describe.each([
  {
    name: 'envelope',
    renderGroup: (month: string) => (
      <EnvelopeBudgetProvider {...providerProps}>
        <ExpenseGroupMonth month={month} group={group} />
      </EnvelopeBudgetProvider>
    ),
  },
  {
    name: 'tracking',
    renderGroup: (month: string) => (
      <TrackingBudgetProvider {...providerProps}>
        <GroupMonth month={month} group={group} />
      </TrackingBudgetProvider>
    ),
  },
])('$name group month', ({ renderGroup }) => {
  it('highlights the active salary month and displays the group totals', () => {
    const { container, rerender } = render(renderGroup('2026-03'));

    expect(container.firstElementChild).toHaveStyle({
      backgroundColor: 'rgb(1, 2, 3)',
    });
    expect(screen.getByText('budgeted')).toBeInTheDocument();
    expect(screen.getByText('spent')).toBeInTheDocument();
    expect(screen.getByText('balance')).toBeInTheDocument();

    rerender(renderGroup('2026-02'));
    expect(container.firstElementChild).toHaveStyle({
      backgroundColor: 'rgb(4, 5, 6)',
    });
  });
});
