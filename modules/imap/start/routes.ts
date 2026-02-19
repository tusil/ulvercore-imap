import router from '@adonisjs/core/services/router'

const MailboxesController = () => import('#modules/imap/http/controllers/mailboxes_controller')
const HealthController = () => import('#modules/imap/http/controllers/health_controller')

router.group(() => {
  router.get('/health', [HealthController, 'index'])

  router.post('/mailboxes', [MailboxesController, 'create'])
  router.get('/mailboxes', [MailboxesController, 'list'])
  router.get('/mailboxes/:id', [MailboxesController, 'show'])
  router.patch('/mailboxes/:id', [MailboxesController, 'update'])
  router.post('/mailboxes/:id/test-connection', [MailboxesController, 'testConnection'])
  router.post('/mailboxes/:id/enable', [MailboxesController, 'enable'])
  router.post('/mailboxes/:id/disable', [MailboxesController, 'disable'])
}).prefix('/imap')
