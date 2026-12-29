import { useState, type FormEvent } from 'react';
import { ApiRequestError } from '../../../shared/api';
import type { DemoStudentAccount } from '../../../entities/team';
import { cancelInvitation, sendInvitation, type TeamSettings } from '../api/teamSettings';
import type { TeamInvitation } from '../api/teamInvitations';

export function isInvitationEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

function errorMessage(error: unknown, fallback: string) {
  if (error instanceof ApiRequestError && error.status === 400 && error.code === 'VALIDATION_FAILED') {
    return '학교 이메일 주소를 확인해 주세요.';
  }
  const code = error instanceof Error ? error.message : '';
  if (code === 'ALREADY_MEMBER') return '이미 팀원인 계정입니다.';
  if (code === 'TEAM_NOT_APPROVED') return '거절된 팀은 초대를 보낼 수 없습니다.';
  if (code === 'ACCESS_DENIED') return '팀 초대 권한이 없습니다.';
  if (code === 'NETWORK_ERROR') return '네트워크 연결을 확인하고 다시 시도해 주세요.';
  return fallback;
}

export function useTeamInvitations(
  teamId: string | undefined,
  findStudent: TeamSettings['findStudent'],
  refresh: () => void,
) {
  const [email, setEmail] = useState('');
  const [formError, setFormError] = useState('');
  const [inviteError, setInviteError] = useState('');
  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [confirmCancel, setConfirmCancel] = useState<TeamInvitation | null>(null);
  const [inviteDialog, setInviteDialog] = useState<{ email: string; account?: DemoStudentAccount; lookedUpEmail: string } | null>(null);
  const [inviteDialogError, setInviteDialogError] = useState('');

  function openInviteDialog(target: string) {
    setInviteDialogError('');
    setInviteDialog({ email: target, lookedUpEmail: target, account: findStudent?.(target) });
  }

  function changeDialogEmail(value: string) {
    setInviteDialog(current => current && { ...current, email: value });
    setInviteDialogError('');
  }

  async function send(target: string) {
    if (!teamId || busyAction) return;
    setBusyAction('invite');
    try {
      await sendInvitation(teamId, target);
      setInviteDialog(null);
      setEmail('');
      refresh();
    } catch (cause) {
      const showError = inviteDialog ? setInviteDialogError : setInviteError;
      showError(errorMessage(cause, '초대를 보내지 못했습니다. 잠시 후 다시 시도해 주세요.'));
    } finally {
      setBusyAction(null);
    }
  }

  function handleInvite(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const target = email.trim();
    if (!isInvitationEmail(target)) {
      setFormError('학교 이메일을 입력해 주세요.');
      return;
    }
    setFormError('');
    setInviteError('');
    if (findStudent) openInviteDialog(target);
    else void send(target);
  }

  function confirmDemoInvite() {
    if (!inviteDialog) return;
    const target = inviteDialog.email.trim();
    if (!isInvitationEmail(target)) {
      setInviteDialogError('학교 이메일을 입력해 주세요.');
      return;
    }
    // 주소를 고쳤다면 새 계정을 다시 확인한 뒤에만 전송한다.
    if (target !== inviteDialog.lookedUpEmail) openInviteDialog(target);
    else if (inviteDialog.account) void send(target);
  }

  async function updateInvitation(invitation: TeamInvitation | null, action: 'cancel' | 'resend') {
    if (!teamId || !invitation || busyAction) return;
    setBusyAction(invitation.id);
    setInviteError('');
    try {
      if (action === 'cancel') {
        await cancelInvitation(teamId, invitation.id);
        setConfirmCancel(null);
      } else {
        await sendInvitation(teamId, invitation.email);
      }
      refresh();
    } catch (cause) {
      setInviteError(errorMessage(cause, action === 'cancel'
        ? '초대를 취소하지 못했습니다. 목록을 새로고침해 주세요.'
        : '초대를 다시 보내지 못했습니다.'));
    } finally {
      setBusyAction(null);
    }
  }

  return {
    email, setEmail, formError, setFormError, inviteError, busyAction, handleInvite,
    inviteDialog, setInviteDialog, inviteDialogError, changeDialogEmail, confirmDemoInvite,
    confirmCancel, setConfirmCancel,
    handleCancel: () => updateInvitation(confirmCancel, 'cancel'),
    handleResend: (invitation: TeamInvitation) => updateInvitation(invitation, 'resend'),
  };
}
