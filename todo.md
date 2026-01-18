# AI Assistant Dashboard TODO

## Database Schema
- [x] Create tasks table for voice input tracking
- [x] Create workflows table for n8n execution tracking
- [x] Create repositories table for GitHub repo connections
- [x] Create notifications table for alerts and errors
- [x] Create settings table for API keys and configuration

## Backend API (tRPC)
- [x] Task management procedures (create, list, get, update status)
- [x] Workflow tracking procedures (list executions, get details, update status)
- [x] Repository management procedures (list repos, connect, disconnect)
- [x] Notification procedures (list, mark as read, create)
- [x] Settings procedures (get, update API keys and preferences)
- [x] Webhook endpoint for n8n status updates
- [x] Webhook endpoint for Cursor agent completion

## Frontend UI
- [x] Dashboard layout with sidebar navigation
- [x] Voice interface dashboard showing recent tasks
- [x] Real-time task tracking panel with status indicators
- [x] GitHub repository integration display
- [x] Notification center component
- [x] Task history log with full details
- [x] Interactive task detail view showing full workflow
- [x] Manual task submission form
- [x] Settings page for API keys and configuration

## Integrations
- [ ] Update n8n workflow to remove TTS node
- [ ] Add Cursor Cloud Agent API call to n8n
- [ ] Configure n8n webhook callbacks to dashboard
- [ ] Set up GitHub API integration for PR tracking
- [ ] Implement notification system (email/webhook)

## Testing & Documentation
- [ ] Test end-to-end voice workflow
- [ ] Write vitest tests for critical procedures
- [ ] Document API endpoints
- [ ] Create user guide for setup
