import linkifyHtml from 'linkify-html';

export const renderDescription = (rawDescription: string, baseUrl: string) => {
  return linkifyHtml(
    rawDescription
      .replace(/https?:\/\/www.youtube.com\/watch?v=(\w+)/g, `${baseUrl}/video/$1`)
      .replace(/https?:\/\/youtu\.be\/(\w+)/g, `${baseUrl}/video/$1`)
      .replace(/https?:\/\/www.youtube.com\/(@\w+)/g, `${baseUrl}/channel/$1`)
      .replace(/\n/g, '<br />')
  );
};

const timeUnits = [
  {
    cutoff: 60,
    singular: 'second',
    plural: 'seconds',
  },
  {
    cutoff: 60,
    singular: 'minute',
    plural: 'minutes',
  },
  {
    cutoff: 24,
    singular: 'hour',
    plural: 'hours',
  },
  {
    cutoff: 7,
    singular: 'day',
    plural: 'days',
  },
  {
    cutoff: 4.35,
    singular: 'week',
    plural: 'weeks',
  },
  {
    cutoff: 12,
    singular: 'month',
    plural: 'months',
  },
  {
    cutoff: Infinity,
    singular: 'year',
    plural: 'years',
  },
];

export const friendlyTime = (timestamp: string) => {
  const now = Date.now();
  const then = Date.parse(timestamp);
  let ago = Math.floor((now - then) / 1000);

  for (const unit of timeUnits) {
    if (ago < unit.cutoff) {
      const pluralization = ago === 1 ? unit.singular : unit.plural;
      return `${ago} ${pluralization} ago`;
    }

    ago = Math.floor(ago / unit.cutoff);
  }

  return timestamp;
};
