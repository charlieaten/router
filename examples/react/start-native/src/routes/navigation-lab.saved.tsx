import { createFileRoute, Outlet } from '@tanstack/react-router'
import { savedNavigator } from '../lab-navigation'
export const Route = createFileRoute('/navigation-lab/saved')({
  navigator: savedNavigator,
  staticData: {
    native: { header: { hidden: true } },
  },
  component: Outlet,
})
