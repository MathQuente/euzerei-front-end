import { LegalPage, type LegalSection } from '../components/legalPage'

const sections: LegalSection[] = [
  {
    heading: '1. Dados que coletamos',
    paragraphs: [
      'Cadastro: e-mail e senha (guardada apenas em forma de hash) ou, se você entrar com Google ou Discord, os dados básicos que esses serviços informam.',
      'Perfil e uso: nome de usuário, foto, banner, biblioteca de jogos, horas jogadas, notas, análises, listas, curtidas em listas e quem você segue.',
      'Histórico da biblioteca: registramos as mudanças de status, horas jogadas, zeradas e datas dos seus jogos, com o momento em que aconteceram.',
      'Notificações: guardamos os avisos mostrados no app (como lançamentos de jogos da sua lista de desejos, importações concluídas, novos seguidores, curtidas nas suas listas e a moderação das suas análises e listas). Depois de 90 dias eles deixam de aparecer e são apagados automaticamente.',
      'Integrações opcionais: ao vincular Steam, Xbox ou PlayStation, guardamos o identificador das contas e importamos sua biblioteca, horas e conquistas.',
      'Imagens: nas fotos de perfil e banners enviados a partir de 1º de dezembro de 2026, removemos os dados embutidos no arquivo (como a localização em que a foto foi tirada) e reduzimos a imagem para, no máximo, 2048 pixels de largura ou altura.',
      'Aceite: data e versão dos Termos que você aceitou ao criar a conta.',
      'Dados técnicos: cookies de sessão e registros de acesso necessários para segurança e limite de tentativas.',
    ],
  },
  {
    heading: '2. Para que usamos',
    paragraphs: [
      'Para criar e manter sua conta, mostrar sua biblioteca e seu perfil, enviar e-mails de verificação e de redefinição de senha, montar retrospectivas do que você jogou e proteger o serviço contra abuso. Tratamos esses dados para executar o serviço que você pediu ao criar a conta e, nas integrações opcionais (Steam, Xbox e PlayStation), com o seu consentimento ao vinculá-las.',
    ],
  },
  {
    heading: '3. Perfis públicos',
    paragraphs: [
      'Seu perfil e sua biblioteca são públicos. Não há opção de torná-los privados nesta versão. Quem visitar seu perfil vê suas notas, análises, listas públicas e os status que você marcou. Listas privadas só você vê. Se uma lista for denunciada, a moderação pode ler o conteúdo dela, mesmo que depois vire privada.',
    ],
  },
  {
    heading: '4. Com quem compartilhamos',
    paragraphs: [
      'Usamos prestadores para operar o serviço: IGDB/Twitch (dados de jogos), Cloudinary (imagens), YouTube (miniaturas e vídeos dos jogos), Brevo (e-mails), Google e Discord (login), Steam, OpenXBL e PlayStation (importação) e o provedor de hospedagem. Os servidores e parte desses prestadores podem ficar fora do Brasil, então seus dados podem ser transferidos para outros países.',
    ],
  },
  {
    heading: '5. Retenção e exclusão',
    paragraphs: [
      'Mantemos seus dados enquanto sua conta existir. Ao excluí-la em Editar perfil, os dados da conta são apagados na hora do nosso banco de dados. Ao excluir a conta, ou ao trocar a foto ou o banner, o arquivo anterior é apagado do Cloudinary. Arquivos enviados e não salvos, ou enviados antes dessa mudança, podem permanecer lá; para removê-los, escreva para euzerei.suporte@gmail.com. Cópias de segurança e registros técnicos de acesso são mantidos pelos provedores de hospedagem por prazo limitado, definido por cada provedor, e apagados automaticamente ao fim desse prazo.',
    ],
  },
  {
    heading: '6. Seus direitos',
    paragraphs: [
      'Conforme o art. 18 da LGPD, você pode pedir acesso, correção, eliminação, portabilidade, informações sobre compartilhamento, e revogar consentimento ou se opor a um tratamento. Escreva para euzerei.suporte@gmail.com; respondemos em até 15 dias.',
    ],
  },
  {
    heading: '7. Cookies e armazenamento no navegador',
    paragraphs: [
      'Cookies de autenticação, necessários para manter você conectado: accessToken (dura 15 minutos), refreshToken (até 7 dias) e oauth_state (10 minutos, só durante o login com Google ou Discord). Todos são enviados apenas por conexão segura e não podem ser lidos por scripts da página.',
      'Armazenamento do navegador (localStorage e sessionStorage), que não sai do seu aparelho: suas preferências (som da roleta, exibição dos jogos que você está jogando na página inicial e temas comemorativos desligados) e dados temporários da sessão (a página para onde voltar depois do login, o aviso de e-mail dispensado e o tempo de espera para reenviar o e-mail de verificação).',
      'YouTube: as miniaturas dos vídeos dos jogos são carregadas do YouTube e, ao tocar um vídeo, o player (youtube-nocookie.com) é carregado e o YouTube pode gravar dados no seu navegador, conforme a política dele.',
      'Não usamos cookies de publicidade nem ferramentas de análise de uso.',
    ],
  },
]

export function PrivacyPage() {
  return (
    <LegalPage
      title="Política de privacidade"
      updatedAt="10 de dezembro de 2026"
      sections={sections}
    />
  )
}
