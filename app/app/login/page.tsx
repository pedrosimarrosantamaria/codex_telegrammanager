
import { redirect } from 'next/navigation'
import { getServerSession } from 'next-auth/next'
import { LoginForm } from '@/components/login-form'

export default async function LoginPage() {
  const session = await getServerSession()

  if (session) {
    redirect('/dashboard')
  }

  return <LoginForm />
}
