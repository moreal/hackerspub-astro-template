import { createSignal, onSettled } from 'solid-js'

interface RelativeTimeProps {
  datetime: string
  class?: string
}

function formatRelativeTime(datetime: string, now: Date): string {
  const date = new Date(datetime)
  const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000)

  const rtf = new Intl.RelativeTimeFormat(undefined, { numeric: 'auto' })

  if (diffInSeconds < 60) {
    return rtf.format(-diffInSeconds, 'second')
  }
  if (diffInSeconds < 3600) {
    return rtf.format(-Math.floor(diffInSeconds / 60), 'minute')
  }
  if (diffInSeconds < 86400) {
    return rtf.format(-Math.floor(diffInSeconds / 3600), 'hour')
  }
  if (diffInSeconds < 2592000) {
    return rtf.format(-Math.floor(diffInSeconds / 86400), 'day')
  }
  if (diffInSeconds < 31536000) {
    return rtf.format(-Math.floor(diffInSeconds / 2592000), 'month')
  }
  return rtf.format(-Math.floor(diffInSeconds / 31536000), 'year')
}

export function RelativeTime(props: RelativeTimeProps) {
  const [now, setNow] = createSignal<Date>()

  onSettled(() => {
    setNow(new Date())
  })

  const label = () => {
    const current = now()
    return current
      ? formatRelativeTime(props.datetime, current)
      : new Date(props.datetime).toLocaleDateString()
  }

  return (
    <time
      class={props.class}
      datetime={props.datetime}
      title={now() && new Date(props.datetime).toLocaleString()}
    >
      {label()}
    </time>
  )
}
