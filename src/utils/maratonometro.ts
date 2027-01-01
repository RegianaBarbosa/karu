import { Drama, OriginTag, UserDramaState } from '../types/karu';

export interface MaratonometroStats {
  watchedEpisodes: number;
  totalActiveEpisodes: number;
  percentage: number;
  completedDramas: number;
  watchingDramas: number;
  estimatedHours: number;
  levelTitle: string;
  levelMessage: string;
  byOrigin: Record<OriginTag, number>;
}

/**
 * Implementa RN-004:
 * Percentual = (episódios assistidos / total de episódios em Assistindo, Pausado ou Concluído) × 100.
 * Títulos em Quero assistir ou Abandonado ficam fora do denominador.
 */
export function calculateMaratonometro(
  catalog: Drama[],
  userList: Record<string, UserDramaState>
): MaratonometroStats {
  let watchedEpisodes = 0;
  let totalActiveEpisodes = 0;
  let completedDramas = 0;
  let watchingDramas = 0;
  let totalMinutes = 0;

  const byOrigin: Record<OriginTag, number> = {
    'K-Drama': 0,
    'C-Drama': 0,
    'J-Drama': 0,
    'T-Drama': 0
  };

  for (const drama of catalog) {
    const entry = userList[drama.id];
    if (!entry) continue;

    const watchedCount = entry.watchedEpisodes.length;
    if (
      entry.status === 'assistindo' ||
      entry.status === 'pausado' ||
      entry.status === 'concluido'
    ) {
      watchedEpisodes += watchedCount;
      totalActiveEpisodes += drama.totalEpisodes;
      totalMinutes += watchedCount * drama.avgEpisodeMinutes;
      byOrigin[drama.originTag] += watchedCount;
    }

    if (entry.status === 'concluido') completedDramas += 1;
    if (entry.status === 'assistindo') watchingDramas += 1;
  }

  const percentage =
    totalActiveEpisodes > 0
      ? Math.min(100, Math.round((watchedEpisodes / totalActiveEpisodes) * 100))
      : 0;

  let levelTitle = 'Primeiros episódios';
  let levelMessage = 'Marque seus episódios para acompanhar seu ritmo';

  if (percentage >= 80) {
    levelTitle = 'Lenda da maratona';
    levelMessage = 'Quase todos os doramas da sua fila foram concluídos';
  } else if (percentage >= 40) {
    levelTitle = 'Você já é um maratonista';
    levelMessage = 'Seu ritmo na temporada está consistente';
  } else if (percentage > 0) {
    levelTitle = 'Aquecendo a pipoca';
    levelMessage = 'Sua maratona já começou a ganhar forma';
  }

  return {
    watchedEpisodes,
    totalActiveEpisodes,
    percentage,
    completedDramas,
    watchingDramas,
    estimatedHours: Math.round(totalMinutes / 60),
    levelTitle,
    levelMessage,
    byOrigin
  };
}

/**
 * Gera e baixa o card vertical 9:16 "Maratonei!" fiel ao Guia de Identidade Visual Karu.
 */
export function downloadMaratoneiCard(
  stats: MaratonometroStats,
  highlightTitle: string,
  userHandle: string
): void {
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1920;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Fundo gradiente violeta → framboesa fiel à marca
  const bg = ctx.createLinearGradient(0, 0, 1080, 1920);
  bg.addColorStop(0, '#1B1138');
  bg.addColorStop(0.55, '#6C47FF');
  bg.addColorStop(1, '#FF2E74');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1080, 1920);

  // Detalhes de brilho sutis
  ctx.fillStyle = 'rgba(255, 184, 0, 0.22)';
  ctx.beginPath();
  ctx.arc(920, 260, 180, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = 'rgba(255, 46, 116, 0.22)';
  ctx.beginPath();
  ctx.arc(140, 1680, 220, 0, Math.PI * 2);
  ctx.fill();

  // Cabeçalho
  ctx.fillStyle = '#FAF9FD';
  ctx.font = '800 56px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('karu', 540, 180);

  ctx.fillStyle = 'rgba(250, 249, 253, 0.85)';
  ctx.font = '600 34px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(userHandle, 540, 240);

  // Título editorial
  ctx.fillStyle = '#FAF9FD';
  ctx.font = '800 108px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Maratonei!', 540, 440);

  // Anel do Maratonômetro
  const cx = 540;
  const cy = 830;
  const radius = 250;

  ctx.strokeStyle = 'rgba(250, 249, 253, 0.2)';
  ctx.lineWidth = 42;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.stroke();

  const ringGrad = ctx.createLinearGradient(cx - radius, cy, cx + radius, cy);
  ringGrad.addColorStop(0, '#FFB800');
  ringGrad.addColorStop(1, '#FF2E74');
  ctx.strokeStyle = ringGrad;
  ctx.lineCap = 'round';
  ctx.beginPath();
  const startAngle = -Math.PI / 2;
  const endAngle = startAngle + (Math.PI * 2 * stats.percentage) / 100;
  ctx.arc(cx, cy, radius, startAngle, endAngle);
  ctx.stroke();

  ctx.fillStyle = '#FAF9FD';
  ctx.font = '800 144px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(`${stats.percentage}%`, cx, cy + 32);

  ctx.fillStyle = 'rgba(250, 249, 253, 0.9)';
  ctx.font = '600 38px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(
    `${stats.watchedEpisodes} de ${stats.totalActiveEpisodes} episódios`,
    cx,
    cy + 104
  );

  // Cartão de destaque
  ctx.fillStyle = '#FAF9FD';
  ctx.beginPath();
  ctx.roundRect(140, 1210, 800, 260, 42);
  ctx.fill();

  ctx.fillStyle = '#110F1A';
  ctx.font = '800 46px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(stats.levelTitle, 540, 1315);

  ctx.fillStyle = '#6C47FF';
  ctx.font = '700 36px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(`Destaque: ${highlightTitle}`, 540, 1390);

  // Tag #Karu
  ctx.fillStyle = 'rgba(17, 15, 26, 0.45)';
  ctx.beginPath();
  ctx.roundRect(380, 1560, 320, 96, 48);
  ctx.fill();

  ctx.fillStyle = '#FAF9FD';
  ctx.font = '800 42px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('#Karu', 540, 1622);

  ctx.fillStyle = 'rgba(250, 249, 253, 0.85)';
  ctx.font = '600 32px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Seu clube dorameiro', 540, 1760);

  const link = document.createElement('a');
  link.download = 'karu-maratonei.png';
  link.href = canvas.toDataURL('image/png');
  link.click();
}
