
import { redirect } from 'next/navigation'
import { getServerSession } from 'next-auth/next'

export default async function HomePage() {
  const session = await getServerSession()

  if (session) {
    redirect('/dashboard')
  } else {
    redirect('/login')
  }
}
