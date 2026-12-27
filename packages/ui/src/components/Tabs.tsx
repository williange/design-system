import * as T from '@radix-ui/react-tabs';
import { forwardRef, type ComponentPropsWithoutRef } from 'react';
import { cn } from '../lib/cn';

export const Tabs = T.Root;

export const TabsList = forwardRef<HTMLDivElement, ComponentPropsWithoutRef<typeof T.List> & { variant?: 'line' | 'pill' }>(
  function TabsList({ className, variant = 'line', ...p }, ref) {
    return <T.List ref={ref} className={cn('ui-tabs__list', `ui-tabs__list--${variant}`, className)} {...p} />;
  },
);
export const TabsTrigger = forwardRef<HTMLButtonElement, ComponentPropsWithoutRef<typeof T.Trigger>>(function TabsTrigger({ className, ...p }, ref) {
  return <T.Trigger ref={ref} className={cn('ui-tabs__trigger', className)} {...p} />;
});
export const TabsContent = forwardRef<HTMLDivElement, ComponentPropsWithoutRef<typeof T.Content>>(function TabsContent({ className, ...p }, ref) {
  return <T.Content ref={ref} className={cn('ui-tabs__content', className)} {...p} />;
});
