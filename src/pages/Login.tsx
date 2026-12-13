import { useState } from 'react'
import { Link } from 'react-router'
import { enter } from '@/api/accounts'
import { account } from '@/api/mock/workspace'
import { TeamIllustration } from '@/features/team/TeamIllustration'
export function Login() {
  const [register, toggle] = useState(false)
  const [error, fail] = useState('')
  const [busy, setBusy] = useState(false)
  return (
    <main className="workspace grid items-center gap-8 lg:grid-cols-2">
      <section className="hidden text-center lg:block">
        <div className="flex justify-center">
          <TeamIllustration />
        </div>
        <h2 className="mt-6">Куратор</h2>
      </section>
      <form
        className="panel stack mx-auto w-full max-w-[500px]"
        onSubmit={async (e) => {
          e.preventDefault()
          const data = new FormData(e.currentTarget)
          const get = (k: string) => String(data.get(k) || '').trim()
          if (register && get('name').split(/\s+/).length < 2) {
            fail('Укажите фамилию и имя')
            return
          }
          setBusy(true)
          fail('')
          try {
            await enter(
              get('login'),
              String(data.get('pass')),
              register
                ? {
                    email: get('email'),
                    info: {
                      email: get('email'),
                      name: get('name'),
                      skills: '',
                      interests: '',
                      goals: '',
                      hours: 6,
                      about: '',
                      experience: '',
                      durations: [],
                    },
                  }
                : undefined,
            )
          } catch (err) {
            fail((err as Error).message)
            setBusy(false)
          }
        }}
      >
        <h1>{register ? 'Регистрация' : 'Вход'}</h1>
        <p className="subtle">Учебная версия сохраняет аккаунт в этом браузере. Используйте тестовые данные.</p>
        {register && (
          <>
            <label>
              Фамилия и имя
              <input name="name" required maxLength={90} />
            </label>
            <label>
              Почта
              <input type="email" name="email" autoComplete="email" required />
            </label>
          </>
        )}
        <label>
          {register ? 'Логин' : 'Логин или почта'}
          <input name="login" required autoComplete="username" maxLength={100} />
        </label>
        <label>
          Пароль
          <input type="password" name="pass" required autoComplete={register ? 'new-password' : 'current-password'} />
          {register && 'От 10 символов, с буквами и цифрами'}
        </label>
        {error && (
          <p className="text-danger-hover" role="alert">
            {error}
          </p>
        )}
        <button className="primary" disabled={busy}>
          {register ? 'Создать аккаунт' : 'Войти'}
        </button>
        <button
          type="button"
          className="muted-action"
          onClick={() => {
            toggle(!register)
            fail('')
          }}
        >
          {register ? 'Уже есть аккаунт' : 'Зарегистрироваться'}
        </button>
        {account ? (
          <button
            type="button"
            className="secondary"
            onClick={() => {
              sessionStorage.removeItem('kurator.user')
              location.assign('/')
            }}
          >
            Выйти в демоверсию
          </button>
        ) : (
          <Link className="line-link text-center" to="/">
            Посмотреть демоверсию
          </Link>
        )}
      </form>
    </main>
  )
}
