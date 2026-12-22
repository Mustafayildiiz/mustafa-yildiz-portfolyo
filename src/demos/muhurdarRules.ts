import type { Pair } from '../portfolio'

/** Mühürdar's record rules for one system change, small enough to run in the page. */
export type PersonId = 'mehmet' | 'ayse' | 'zeynep' | 'ozlem' | 'mert'
export type Role = 'requester' | 'manager' | 'owner' | 'security'
export type Status = 'DRAFT' | 'PENDING_APPROVAL' | 'APPROVED' | 'IN_PROGRESS' | 'IMPLEMENTED' | 'CLOSED' | 'CANCELLED'
export type Risk = 'LOW' | 'MEDIUM' | 'HIGH'

export const people: Record<PersonId, { name: string; role: Role }> = {
  mehmet: { name: 'Mehmet Kaya', role: 'requester' },
  ayse: { name: 'Ayşe Yılmaz', role: 'manager' },
  zeynep: { name: 'Zeynep Arslan', role: 'manager' },
  ozlem: { name: 'Özlem Demir', role: 'owner' },
  mert: { name: 'Mert Aydın', role: 'security' },
}
export const roles: Record<Role, Pair> = {
  requester: ['Talep sahibi', 'Requester'], manager: ['Yönetici', 'Manager'], owner: ['Sistem sahibi', 'System owner'], security: ['Güvenlik', 'Security'],
}
export const risks: Record<Risk, Pair> = { LOW: ['Düşük', 'Low'], MEDIUM: ['Orta', 'Medium'], HIGH: ['Yüksek', 'High'] }
const rank: Record<Risk, number> = { LOW: 0, MEDIUM: 1, HIGH: 2 }
const assigned: Record<Exclude<Role, 'requester'>, PersonId> = { manager: 'ayse', owner: 'ozlem', security: 'mert' }

export type Approval = { role: Role; by: PersonId; onBehalf?: PersonId }
export type LogEntry = { id: number; code: string; by: PersonId; text: Pair; from?: string; to?: string }
export type Record_ = {
  status: Status; revision: number; risk: Risk; floor: Risk
  backout: string; checklist: readonly boolean[]
  approvals: readonly Approval[]
  delegate?: { from: PersonId; to: PersonId }
  outcome?: 'SUCCESS' | 'FAILED_ROLLED_BACK'; note: string
  rejection?: { by: PersonId; reason: string }
  log: readonly LogEntry[]
}
export type Action =
  | { type: 'backout'; value: string } | { type: 'checklist'; index: number } | { type: 'risk'; value: Risk }
  | { type: 'submit' } | { type: 'approve' } | { type: 'reject'; reason: string } | { type: 'raise' }
  | { type: 'delegate'; to: PersonId } | { type: 'cancel' } | { type: 'start' }
  | { type: 'finish'; outcome: 'SUCCESS' | 'FAILED_ROLLED_BACK'; note: string } | { type: 'close' }
export type Result = { record: Record_; ok: boolean; message?: Pair }

export const firstRecord: Record_ = {
  status: 'DRAFT', revision: 1, risk: 'MEDIUM', floor: 'MEDIUM', backout: '', checklist: [true, true, false], approvals: [], note: '',
  log: [{ id: 1, code: 'CREATED', by: 'mehmet', text: ['Kayıt açıldı', 'Record opened'] }],
}

export const chainOf = (record: Record_): Exclude<Role, 'requester'>[] => record.risk === 'HIGH' ? ['manager', 'owner', 'security'] : ['manager', 'owner']
export const nextRole = (record: Record_) => record.status === 'PENDING_APPROVAL' ? chainOf(record)[record.approvals.length] : undefined
export const approverOf = (role: Exclude<Role, 'requester'>) => assigned[role]

/** Every button goes through here, so the answer comes from the rule and not from a hidden button. */
export function act(record: Record_, by: PersonId, action: Action): Result {
  const person = people[by]
  const no = (tr: string, en: string): Result => ({ record, ok: false, message: [tr, en] })
  const yes = (change: Partial<Record_>, code: string, text: Pair, message: Pair = text, diff?: { from: string; to: string }): Result => ({
    ok: true, message, record: { ...record, ...change, log: [...record.log, { id: record.log.length + 1, code, by, text, ...diff }] },
  })
  const mine = by === 'mehmet'

  switch (action.type) {
    case 'backout': case 'checklist': case 'risk': {
      if (!mine) return no('Kaydı yalnızca talep sahibi düzenler.', 'Only the requester edits the record.')
      if (record.status !== 'DRAFT') return no('Kayıt yalnızca taslakken düzenlenir.', 'A record can only be edited while it is a draft.')
      if (action.type === 'backout') return { ok: true, record: { ...record, backout: action.value } }
      if (action.type === 'checklist') return { ok: true, record: { ...record, checklist: record.checklist.map((item, i) => i === action.index ? !item : item) } }
      if (rank[action.value] < rank[record.floor]) return no(`Risk tabanı ${risks[record.floor][0]}. Bunun altına inilemez.`, `The risk floor is ${risks[record.floor][1]}. You can’t go below it.`)
      return { ok: true, record: { ...record, risk: action.value } }
    }
    case 'submit': {
      if (!mine) return no('Kaydı yalnızca talep sahibi onaya gönderir.', 'Only the requester sends the record for approval.')
      if (record.status !== 'DRAFT') return no('Kayıt zaten onaya gönderildi.', 'The record was already sent.')
      if (!record.backout.trim()) return no('Geri dönüş planı boş. Kayıt onaya gönderilemez.', 'The backout plan is empty. The record can’t be sent.')
      if (record.checklist.includes(false)) return no('Kontrol listesi tamamlanmadı. Kayıt onaya gönderilemez.', 'The checklist isn’t complete. The record can’t be sent.')
      return yes({ status: 'PENDING_APPROVAL', approvals: [], rejection: undefined }, 'SUBMITTED', [`Onaya gönderildi (revizyon ${record.revision})`, `Sent for approval (revision ${record.revision})`], undefined, { from: 'DRAFT', to: 'PENDING_APPROVAL' })
    }
    case 'approve': case 'reject': case 'raise': {
      if (record.status !== 'PENDING_APPROVAL') return no('Kayıt şu an onay beklemiyor.', 'The record isn’t waiting for approval.')
      if (mine) return no('Kimse kendi kaydını onaylayamaz ya da reddedemez.', 'Nobody can decide on their own record.')
      const role = nextRole(record)!
      const owner = assigned[role]
      const standsIn = record.delegate?.from === owner && record.delegate.to === by
      if (by !== owner && !standsIn) {
        if (record.approvals.some(item => item.by === by)) return no('Bu kişi kararını verdi. Aynı kişi iki kez karar veremez.', 'This person has already decided. Nobody decides twice.')
        if (by === 'zeynep') return no('Bu adım Ayşe’ye atandı. Zeynep’in karar verebilmesi için Ayşe’nin vekâlet vermesi gerekir.', 'This step belongs to Ayşe. Zeynep needs a delegation from Ayşe to decide.')
        if (!chainOf(record).includes(person.role as Exclude<Role, 'requester'>)) return no('Orta riskli kayıtta güvenlik adımı yok.', 'A medium-risk record has no security step.')
        return no(`Sıra ${people[owner].name} kişisinde (${roles[role][0].toLocaleLowerCase('tr')}).`, `It is ${people[owner].name}’s turn (${roles[role][1].toLowerCase()}).`)
      }
      const as: Pair = standsIn ? [`, ${people[owner].name} vekili olarak`, `, on behalf of ${people[owner].name}`] : ['', '']
      if (action.type === 'raise') {
        if (record.risk === 'HIGH') return no('Risk zaten en yüksek seviyede.', 'The risk is already at the highest level.')
        return yes({ risk: 'HIGH', floor: 'HIGH' }, 'RISK_RAISED', ['Risk yükseltildi, güvenlik adımı eklendi', 'Risk raised, security step added'], ['Risk yükseltildi. Zincire güvenlik adımı eklendi, verilmiş onaylar korundu.', 'Risk raised. A security step was added and earlier approvals were kept.'], { from: `risk: ${record.risk}`, to: 'risk: HIGH' })
      }
      if (action.type === 'reject') {
        if (!action.reason.trim()) return no('Gerekçe yazmadan reddedilemez.', 'You can’t reject without a reason.')
        return yes({ status: 'DRAFT', revision: record.revision + 1, approvals: [], rejection: { by, reason: action.reason.trim() } }, 'REJECTED', [`Reddedildi${as[0]}: ${action.reason.trim()}`, `Rejected${as[1]}: ${action.reason.trim()}`], ['Reddedildi. Kayıt taslağa döndü, onaylar baştan alınacak.', 'Rejected. The record is a draft again and the chain starts over.'], { from: `revision: ${record.revision}`, to: `revision: ${record.revision + 1}` })
      }
      const approvals = [...record.approvals, { role, by, onBehalf: standsIn ? owner : undefined }]
      const done = approvals.length === chainOf(record).length
      return yes({ approvals, status: done ? 'APPROVED' : 'PENDING_APPROVAL' }, 'APPROVED', [`${roles[role][0]} adımı onaylandı${as[0]}`, `${roles[role][1]} step approved${as[1]}`],
        done ? ['Son onay da alındı. Mehmet uygulamaya başlayabilir.', 'That was the last approval. Mehmet can start the change.'] : [`Onaylandı. Sıra ${people[assigned[chainOf(record)[approvals.length]]].name} kişisinde.`, `Approved. ${people[assigned[chainOf(record)[approvals.length]]].name} is next.`],
        done ? { from: 'PENDING_APPROVAL', to: 'APPROVED' } : undefined)
    }
    case 'delegate': {
      if (person.role === 'requester') return no('Talep sahibinin devredecek onay yetkisi yok.', 'A requester has no approval right to hand over.')
      if (action.to === by) return no('Kişi kendini vekil atayamaz.', 'You can’t delegate to yourself.')
      if (people[action.to].role !== person.role) return no(`Vekil aynı rolde olmalı. ${people[action.to].name} ${roles[people[action.to].role][0].toLocaleLowerCase('tr')} rolünde.`, `A delegate must have the same role. ${people[action.to].name} is a ${roles[people[action.to].role][1].toLowerCase()}.`)
      if (record.delegate?.from === by) return no('Bu vekâlet zaten açık.', 'This delegation is already active.')
      return yes({ delegate: { from: by, to: action.to } }, 'DELEGATED', [`Vekâlet ${people[action.to].name} kişisine verildi (7 gün)`, `Delegated to ${people[action.to].name} (7 days)`], [`Artık ${people[action.to].name} da karar verebilir. Kayıtta “vekil olarak” yazar.`, `${people[action.to].name} can now decide too. The record will say “on behalf of”.`])
    }
    case 'cancel': {
      if (!mine) return no('Kaydı yalnızca talep sahibi iptal eder.', 'Only the requester can cancel the record.')
      if (!['DRAFT', 'PENDING_APPROVAL', 'APPROVED'].includes(record.status)) return no('Uygulama başladıktan sonra iptal edilemez.', 'It can’t be cancelled once the change has started.')
      return yes({ status: 'CANCELLED' }, 'CANCELLED', ['Kayıt iptal edildi', 'Record cancelled'], undefined, { from: record.status, to: 'CANCELLED' })
    }
    case 'start': case 'finish': case 'close': {
      if (!mine) return no('Bu adımı talep sahibi yapar.', 'The requester does this step.')
      if (action.type === 'start') return record.status === 'APPROVED'
        ? yes({ status: 'IN_PROGRESS' }, 'STARTED', ['Uygulamaya başlandı', 'Change started'], undefined, { from: 'APPROVED', to: 'IN_PROGRESS' })
        : no('Bütün onaylar alınmadan uygulamaya başlanamaz.', 'The change can’t start before every approval is in.')
      if (action.type === 'finish') {
        if (record.status !== 'IN_PROGRESS') return no('Önce uygulamaya başlanmalı.', 'Start the change first.')
        if (!action.note.trim()) return no('Sonuç notu yazılmadan bitirilemez.', 'It can’t be finished without a result note.')
        return yes({ status: 'IMPLEMENTED', outcome: action.outcome, note: action.note.trim() }, 'IMPLEMENTED', [`Sonuç girildi: ${action.note.trim()}`, `Result recorded: ${action.note.trim()}`], ['Sonuç kaydedildi. Kayıt kapatılabilir.', 'The result is saved. The record can be closed.'], { from: 'IN_PROGRESS', to: `IMPLEMENTED (${action.outcome})` })
      }
      return record.status === 'IMPLEMENTED'
        ? yes({ status: 'CLOSED' }, 'CLOSED', ['Kayıt kapandı', 'Record closed'], ['Kayıt kapandı. Bütün adımlar denetim kaydında duruyor.', 'The record is closed. Every step stays in the audit log.'], { from: 'IMPLEMENTED', to: 'CLOSED' })
        : no('Sonuç ve not girilmeden kayıt kapatılamaz.', 'The record can’t be closed without a result and a note.')
    }
  }
}
