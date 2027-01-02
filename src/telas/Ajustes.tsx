import { useState, type ChangeEvent } from 'react'
import { Metas } from '../componentes/Metas'
import { gerarBackup, lerBackup, restaurarBackup, type Backup } from '../dados/backup'
import { tentar } from '../dados/eventos'
import { salvarPerfil } from '../dados/repositorio'
import { formatarData, paraTextoLocal } from '../dominio/calculos'
import type { Perfil } from '../dominio/tipos'

function CopiaDeSeguranca({ perfil, total }: { perfil: Perfil; total: number }) {
  const [pendente, setPendente] = useState<Backup>()
  const [mensagem, setMensagem] = useState<{ texto: string; erro?: boolean }>()

  async function exportar() {
    const backup = await gerarBackup()
    const url = URL.createObjectURL(new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' }))
    const link = document.createElement('a')
    link.href = url
    link.download = `minhasaude-${paraTextoLocal(new Date()).slice(0, 10)}.json`
    link.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
    await salvarPerfil({ ...backup.perfil, ultimoBackup: backup.geradoEm })
    setMensagem({ texto: 'Backup gerado. Guarde o arquivo em um lugar seguro.' })
  }

  async function escolher(evento: ChangeEvent<HTMLInputElement>) {
    const arquivo = evento.target.files?.[0]
    evento.target.value = ''
    if (!arquivo) return
    setMensagem(undefined)
    try {
      setPendente(lerBackup(await arquivo.text()))
    } catch (e) {
      setPendente(undefined)
      setMensagem({ texto: (e as Error).message, erro: true })
    }
  }

  async function confirmar() {
    try {
      await restaurarBackup(pendente!)
      setMensagem({ texto: 'Dados restaurados.' })
    } catch {
      setMensagem({ texto: 'A restauração não terminou. Nenhum registro foi perdido; confira a linha do tempo antes de tentar de novo.', erro: true })
    }
    setPendente(undefined)
  }

  return (
    <section className="cartao">
      <h2>Backup</h2>
      <p className="suave">
        Último backup: {perfil.ultimoBackup ? formatarData(paraTextoLocal(new Date(perfil.ultimoBackup))) : 'nunca'}
      </p>
      <button className="principal" onClick={() => tentar(exportar())}>
        Exportar backup
      </button>
      <label>
        Restaurar de um arquivo
        <input type="file" accept="application/json,.json" onChange={(e) => void escolher(e)} />
      </label>
      {pendente && (
        <div className="aviso">
          <span>
            Substituir os {total} registro(s) atuais pelos {pendente.medicoes.length} do backup? Isso não pode ser desfeito.
          </span>
          <button className="perigo" onClick={() => void confirmar()}>
            Substituir
          </button>
          <button onClick={() => setPendente(undefined)}>Cancelar</button>
        </div>
      )}
      {mensagem && (
        <p className={mensagem.erro ? 'erro' : 'sucesso'} role="status">
          {mensagem.texto}
        </p>
      )}
    </section>
  )
}

export function Ajustes({ perfil, total }: { perfil: Perfil; total: number }) {
  return (
    <>
      <div className="cartao">
        <h2>Perfil e metas</h2>
        <Metas perfil={perfil} />
      </div>
      <CopiaDeSeguranca perfil={perfil} total={total} />
    </>
  )
}
