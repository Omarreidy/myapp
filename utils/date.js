const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export const todayKey = () => new Date().toISOString().split('T')[0];

export const formatDate = (date = new Date()) =>
  `${DAYS[date.getDay()]}, ${MONTHS[date.getMonth()]} ${date.getDate()}`;

export const keyFromDate = (date) => date.toISOString().split('T')[0];

export const daysAgoDate = (n) => {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d;
};

export const shortLabel = (dateKey) => {
  const d = new Date(dateKey + 'T12:00:00');
  return `${d.getMonth() + 1}/${d.getDate()}`;
};

export const dayLabel = (dateKey) => {
  const d = new Date(dateKey + 'T12:00:00');
  return ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'][d.getDay()];
};
