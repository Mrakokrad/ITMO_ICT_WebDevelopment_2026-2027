<script>
import { request } from '../api'

export default {
  data() {
    return { form: { first_name: '', last_name: '', email: '' }, currentPassword: '', newPassword: '', error: '', message: '' }
  },
  async mounted() {
    try {
      const user = await request('/auth/users/me/')
      this.form = { first_name: user.first_name, last_name: user.last_name, email: user.email }
    } catch (error) { this.error = error.message }
  },
  methods: {
    async save() {
      this.error = ''; this.message = ''
      try {
        await request('/auth/users/me/', 'PATCH', this.form)
        this.message = 'Данные сохранены'
      } catch (error) { this.error = error.message }
    },
    async changePassword() {
      this.error = ''; this.message = ''
      try {
        await request('/auth/users/set_password/', 'POST', {
          current_password: this.currentPassword, new_password: this.newPassword
        })
        this.currentPassword = ''; this.newPassword = ''
        this.message = 'Пароль изменён'
      } catch (error) { this.error = error.message }
    }
  }
}
</script>

<template>
  <h1>Профиль</h1>
  <v-alert v-if="error" type="error">{{ error }}</v-alert>
  <v-alert v-if="message" type="success">{{ message }}</v-alert>
  <form class="edit-form" @submit.prevent="save">
    <v-text-field v-model="form.first_name" label="Имя" />
    <v-text-field v-model="form.last_name" label="Фамилия" />
    <v-text-field v-model="form.email" label="Email" type="email" />
    <v-btn type="submit" color="primary">Сохранить профиль</v-btn>
  </form>
  <h2>Смена пароля</h2>
  <form class="edit-form" @submit.prevent="changePassword">
    <v-text-field v-model="currentPassword" label="Текущий пароль" type="password" required />
    <v-text-field v-model="newPassword" label="Новый пароль" type="password" required />
    <v-btn type="submit" color="primary">Изменить пароль</v-btn>
  </form>
</template>
