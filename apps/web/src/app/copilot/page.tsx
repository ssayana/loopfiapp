import { redirect } from 'next/navigation';

/**
 * LoopFI Copilot is now merged into the Admin Console (/admin#copilot).
 */
export default function CopilotRedirectPage() {
  redirect('/admin#copilot');
}
