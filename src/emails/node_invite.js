import MailService from '../services/mailer.js';
import { renderEmail, escapeHtml } from './helpers.js';
import { getAppUrl } from '../utils/app_url.js';

export async function sendNodeInviteEmail({ to, name, inviterName, inviterEmail, hostname, domainName }) {
	const [cluster = '', ...domain] = domainName?.split('.') ?? [];
	const html = renderEmail('node_invite', {
		name: escapeHtml(name || to),
		inviterName: escapeHtml(inviterName || inviterEmail),
		inviterEmail: escapeHtml(inviterEmail),
		host: escapeHtml(hostname),
		cluster: escapeHtml(cluster),
		domain: escapeHtml(domain.join('.')),
		url: escapeHtml(getAppUrl())
	});
	const node = [hostname, domainName].filter(Boolean).join('.');
	await MailService.sendEmail({ to, subject: `You are now an admin of ${node}`, html });
}
