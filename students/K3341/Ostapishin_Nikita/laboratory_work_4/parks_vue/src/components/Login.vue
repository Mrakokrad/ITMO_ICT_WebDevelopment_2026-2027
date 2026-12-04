<script>
import { request } from '../api'

export default {
  emits: ['login'],
  data() {
    return { username: '', password: '', email: '', register: false, error: '' }
  },
  methods: {
    async submit() {
      this.error = ''
      try {
        if (this.register) {
          await request('/auth/users/', 'POST', {
            username: this.username, password: this.password, email: this.email
          })
        }
        const data = await request('/auth/token/login/', 'POST', {
          username: this.username, password: this.password
        })
        sessionStorage.setItem('token', data.auth_token)
        const user = await request('/auth/users/me/')
        this.$emit('login', user)
      } catch (error) {
        this.error = error.message
      }
    }
  }
}
</script>

<template>
  <section class="login">
    <h1>{{ register ? 'Регистрация' : 'Вход' }}</h1>
    <v-alert v-if="error" type="error" class="mb-4">{{ error }}</v-alert>
    <form @submit.prevent="submit">
      <v-text-field v-model="username" label="Логин" required />
      <v-text-field v-if="register" v-model="email" label="Email" type="email" />
      <v-text-field v-model="password" label="Пароль" type="password" required />
      <v-btn type="submit" color="primary">{{ register ? 'Зарегистрироваться' : 'Войти' }}</v-btn>
      <v-btn variant="text" @click="register = !register; error = ''">{{ register ? 'Уже есть аккаунт' : 'Регистрация' }}</v-btn>
    </form>
  </section>
</template>
