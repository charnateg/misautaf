import { WidgetTaskHandlerProps } from 'react-native-android-widget';
import { loadData } from '../utils/storage';
import { MisotafWidget } from './MisotafWidget';

const nameToWidget = {
  MisotafWidget,
};

export async function widgetTaskHandler(props: WidgetTaskHandlerProps) {
  const widgetInfo = props.widgetInfo;
  const Widget = nameToWidget[widgetInfo.widgetName as keyof typeof nameToWidget];

  switch (props.widgetAction) {
    case 'WIDGET_ADDED':
    case 'WIDGET_UPDATE':
    case 'WIDGET_RESIZED': {
      const data = await loadData().catch(() => null);
      const streak = data?.globalStreak ?? 0;
      const lang = data?.settings.language ?? 'fr';
      const activeObjective = data?.objectives.find(
        o => !o.isCompleted && !o.isAbandoned
      );
      const objectiveTitle = activeObjective?.title ?? '';

      props.renderWidget(
        Widget({ streak, objectiveTitle, lang })
      );
      break;
    }

    case 'WIDGET_DELETED':
      break;

    default:
      break;
  }
}
