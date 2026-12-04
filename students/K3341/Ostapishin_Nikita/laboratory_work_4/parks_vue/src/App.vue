<script>
import { request } from './api'
import Login from './components/Login.vue'
import Profile from './components/Profile.vue'
import Reports from './components/Reports.vue'
import Sites from './components/Sites.vue'
import Plants from './components/Plants.vue'
import Care from './components/Care.vue'

export default {
  components: { Login, Profile, Reports, Sites, Plants, Care },
  data() { return { user: null, page: 'Sites' } },
  async mounted() {
    if (sessionStorage.getItem('token')) {
      try { this.user = await request('/auth/users/me/') }
      catch { sessionStorage.removeItem('token') }
    }
  },
  methods: {
    login(user) { this.user = user; this.page = 'Sites' },
    async logout() {
      try { await request('/auth/token/logout/', 'POST') }
      catch { /* Вкладка завершает сессию даже при недоступном сервере. */ }
      finally {
        sessionStorage.removeItem('token')
        this.user = null
      }
    }
  }
}
</script>

<template>
  <v-app>
    <main>
      <Login v-if="!user" @login="login" />
      <template v-else>
        <header><h1>Благоустройство парков</h1><span>{{ user.username }}</span><v-btn @click="logout">Выйти</v-btn></header>
        <nav>
          <v-btn variant="text" @click="page = 'Sites'">Объекты</v-btn>
          <v-btn variant="text" @click="page = 'Plants'">Растения</v-btn>
          <v-btn variant="text" @click="page = 'Care'">График ухода</v-btn>
          <v-btn variant="text" @click="page = 'Reports'">Отчёты</v-btn>
          <v-btn variant="text" @click="page = 'Profile'">Профиль</v-btn>
        </nav>
        <Sites v-if="page === 'Sites'" />
        <Plants v-if="page === 'Plants'" />
        <Care v-if="page === 'Care'" />
        <Reports v-if="page === 'Reports'" />
        <Profile v-if="page === 'Profile'" />
      </template>
    </main>
  </v-app>
</template>

<style>
main {max-width: 1200px; margin: 25px auto; padding: 0 15px; width: 100%;}
header {display: flex; gap: 20px; align-items: center; flex-wrap: wrap;}
nav {margin: 20px 0; border-top: 1px solid #ddd; border-bottom: 1px solid #ddd; padding: 8px 0;}
h1 {font-size: 26px; margin-bottom: 20px;} h2 {font-size: 20px; margin: 20px 0 12px;}
.edit-form {max-width: 600px; margin-bottom: 25px; padding: 15px; background: #f5f5f5;}
.login {max-width: 450px; margin: 60px auto;}
.v-table td {white-space: normal;} .v-alert {margin: 15px 0; white-space: pre-wrap;}
</style>
