import Head from 'next/head';
import AuthForm from '../components/AuthForm/AuthForm.jsx';

export default function SignupPage() {
  return (
    <>
      <Head>
        <title>Sign up | Word Explorer</title>
      </Head>
      <AuthForm mode="signup" />
    </>
  );
}
