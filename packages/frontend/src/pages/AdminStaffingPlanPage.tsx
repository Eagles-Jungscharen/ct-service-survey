import type { ChurchToolsEventDto } from '@ct-service-survey/shared';
import { Button, Card, Checkbox, Dropdown, Field, Input, Option, Spinner, Text, Title1, makeStyles, tokens } from '@fluentui/react-components';
import React from 'react';

import { useServices } from '../hooks/useServices';
import { useSurveys, useFetchChurchToolsEvents } from '../hooks/useSurveys';

type SemesterValue = 'h1' | 'h2';

const useStyles = makeStyles({
  container: {
    padding: tokens.spacingVerticalXXL,
    maxWidth: '1200px',
    margin: '0 auto',
  },
  filterRow: {
    display: 'grid',
    gridTemplateColumns: '220px 140px 1fr auto',
    gap: tokens.spacingHorizontalM,
    alignItems: 'end',
    marginTop: tokens.spacingVerticalL,
    marginBottom: tokens.spacingVerticalL,
  },
  hintRow: {
    marginBottom: tokens.spacingVerticalM,
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
  },
  tableHeader: {
    textAlign: 'left',
    padding: tokens.spacingVerticalS,
    borderBottom: `1px solid ${tokens.colorNeutralStroke2}`,
  },
  tableCell: {
    padding: tokens.spacingVerticalS,
    borderBottom: `1px solid ${tokens.colorNeutralStroke2}`,
    verticalAlign: 'top',
  },
  errorText: {
    color: tokens.colorPaletteRedForeground1,
  },
  emptyState: {
    marginTop: tokens.spacingVerticalL,
  },
});

const getDefaultSemester = (): SemesterValue => {
  const month = new Date().getMonth();
  return month < 6 ? 'h1' : 'h2';
};

const getSemesterRange = (year: number, semester: SemesterValue): { startDate: Date; endDate: Date } => {
  if (semester === 'h1') {
    return {
      startDate: new Date(Date.UTC(year, 0, 1, 0, 0, 0)),
      endDate: new Date(Date.UTC(year, 5, 30, 23, 59, 59)),
    };
  }

  return {
    startDate: new Date(Date.UTC(year, 6, 1, 0, 0, 0)),
    endDate: new Date(Date.UTC(year, 11, 31, 23, 59, 59)),
  };
};

const formatDate = (date: string): string => {
  return new Date(date).toLocaleDateString('de-DE', {
    weekday: 'short',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
};

export const AdminStaffingPlanPage: React.FunctionComponent = () => {
  const styles = useStyles();
  const { data: services, isLoading: servicesLoading } = useServices();
  const { data: surveys } = useSurveys();
  const fetchEventsMutation = useFetchChurchToolsEvents();

  const [semester, setSemester] = React.useState<SemesterValue>(getDefaultSemester());
  const [year, setYear] = React.useState<number>(new Date().getFullYear());
  const [selectedServiceId, setSelectedServiceId] = React.useState<number | undefined>(undefined);
  const [events, setEvents] = React.useState<ChurchToolsEventDto[]>([]);
  const [showPlannedEntries, setShowPlannedEntries] = React.useState<boolean>(true);

  const plannedEntriesByEventId = React.useMemo(() => {
    const counts = new Map<number, number>();
    surveys
      ?.filter((survey) => survey.status !== 'closed')
      .forEach((survey) => {
        survey.dates.forEach((serviceDate) => {
          counts.set(serviceDate.eventId, (counts.get(serviceDate.eventId) ?? 0) + 1);
        });
      });

    return counts;
  }, [surveys]);

  const loadEvents = React.useCallback(async () => {
    const { startDate, endDate } = getSemesterRange(year, semester);
    const response = await fetchEventsMutation.mutateAsync({
      startDate: startDate.toISOString(),
      endDate: endDate.toISOString(),
      serviceId: selectedServiceId,
    });

    setEvents(response.events);
  }, [fetchEventsMutation, semester, selectedServiceId, year]);

  React.useEffect(() => {
    void loadEvents();
  }, [loadEvents]);

  const selectedServiceName = React.useMemo(() => {
    if (!selectedServiceId) {
      return 'Alle Dienste';
    }

    return services?.find((service) => service.id === selectedServiceId)?.name ?? 'Alle Dienste';
  }, [selectedServiceId, services]);

  return (
    <div className={styles.container}>
      <Title1>Einsatzplan</Title1>

      <div className={styles.filterRow}>
        <Field label="Semester">
          <Dropdown
            value={semester === 'h1' ? 'Januar - Juni' : 'Juli - Dezember'}
            selectedOptions={[semester]}
            onOptionSelect={(_, data) => {
              if (data.optionValue === 'h1' || data.optionValue === 'h2') {
                setSemester(data.optionValue);
              }
            }}
          >
            <Option value="h1">Januar - Juni</Option>
            <Option value="h2">Juli - Dezember</Option>
          </Dropdown>
        </Field>

        <Field label="Jahr">
          <Input
            type="number"
            value={String(year)}
            onChange={(_, data) => setYear(Number(data.value || new Date().getFullYear()))}
          />
        </Field>

        <Field label="Dienstfilter (optional)">
          {servicesLoading ? (
            <Spinner size="tiny" />
          ) : (
            <Dropdown
              value={selectedServiceName}
              selectedOptions={selectedServiceId ? [String(selectedServiceId)] : ['all']}
              onOptionSelect={(_, data) => {
                if (!data.optionValue || data.optionValue === 'all') {
                  setSelectedServiceId(undefined);
                  return;
                }

                setSelectedServiceId(Number(data.optionValue));
              }}
            >
              <Option value="all">Alle Dienste</Option>
              {services?.map((service) => (
                <Option key={service.id} value={String(service.id)}>
                  {service.name}
                </Option>
              ))}
            </Dropdown>
          )}
        </Field>

        <Button appearance="primary" onClick={() => void loadEvents()} disabled={fetchEventsMutation.isPending}>
          {fetchEventsMutation.isPending ? 'Lädt...' : 'Anzeigen'}
        </Button>
      </div>

      <div className={styles.hintRow}>
        <Checkbox
          checked={showPlannedEntries}
          label="Interne geplante Einsätze anzeigen"
          onChange={(_, data) => setShowPlannedEntries(!!data.checked)}
        />
      </div>

      {fetchEventsMutation.isError && (
        <Text className={styles.errorText}>
          Fehler beim Laden des Einsatzplans: {fetchEventsMutation.error.message}
        </Text>
      )}

      <Card>
        <table className={styles.table}>
          <thead>
            <tr>
              <th className={styles.tableHeader}>Datum</th>
              <th className={styles.tableHeader}>Event</th>
              <th className={styles.tableHeader}>Kalender</th>
              {showPlannedEntries && <th className={styles.tableHeader}>Geplante Einsätze (intern)</th>}
            </tr>
          </thead>
          <tbody>
            {events.map((event) => (
              <tr key={event.id}>
                <td className={styles.tableCell}>{formatDate(event.startDate)}</td>
                <td className={styles.tableCell}>{event.name}</td>
                <td className={styles.tableCell}>
                  {event.calendarName ?? 'Unbekannter Kalender'}
                  {event.calendarId ? ` (${event.calendarId})` : ''}
                </td>
                {showPlannedEntries && (
                  <td className={styles.tableCell}>{plannedEntriesByEventId.get(event.id) ?? 0}</td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </Card>

      {events.length === 0 && !fetchEventsMutation.isPending && (
        <Text className={styles.emptyState}>Keine Events für den gewählten Zeitraum gefunden.</Text>
      )}
    </div>
  );
};
