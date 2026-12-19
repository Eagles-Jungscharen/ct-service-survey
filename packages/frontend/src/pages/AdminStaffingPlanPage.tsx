import type { ChurchToolsEventDto } from '@ct-service-survey/shared';
import {
  Button,
  Card,
  Checkbox,
  DataGrid,
  DataGridBody,
  DataGridCell,
  DataGridHeader,
  DataGridHeaderCell,
  DataGridRow,
  Dropdown,
  Field,
  Input,
  Option,
  Spinner,
  Text,
  Title1,
  createTableColumn,
  makeStyles,
  tokens,
} from '@fluentui/react-components';
import React from 'react';

import { useServices } from '../hooks/useServices';
import { useSurveys, useFetchChurchToolsEvents } from '../hooks/useSurveys';

type SemesterValue = 'h1' | 'h2';

interface StaffingRow {
  id: number;
  startDate: string;
  name: string;
  calendarDisplay: string;
  servicesDisplay: string;
  plannedEntries: number;
}

const useStyles = makeStyles({
  container: {
    padding: tokens.spacingVerticalXXL,
    maxWidth: '1200px',
    margin: '0 auto',
  },
  filterRow: {
    display: 'grid',
    gridTemplateColumns: '1fr 220px 140px auto',
    gap: tokens.spacingHorizontalM,
    alignItems: 'end',
    marginTop: tokens.spacingVerticalL,
    marginBottom: tokens.spacingVerticalL,
  },
  servicesFilterCard: {
    marginBottom: tokens.spacingVerticalM,
    padding: tokens.spacingVerticalM,
  },
  servicesFilterList: {
    display: 'flex',
    flexWrap: 'wrap',
    columnGap: tokens.spacingHorizontalL,
    rowGap: tokens.spacingVerticalS,
    marginTop: tokens.spacingVerticalS,
  },
  hintRow: {
    marginBottom: tokens.spacingVerticalM,
  },
  grid: {
    marginTop: tokens.spacingVerticalM,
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

const formatDateWithTime = (date: string): string => {
  return new Date(date).toLocaleString('de-DE', {
    weekday: 'short',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
};

export const AdminStaffingPlanPage: React.FunctionComponent = () => {
  const styles = useStyles();
  const { data: services } = useServices();
  const { data: surveys } = useSurveys();
  const fetchEventsMutation = useFetchChurchToolsEvents();
  const { mutateAsync: fetchEvents } = fetchEventsMutation;

  const [semester, setSemester] = React.useState<SemesterValue>(getDefaultSemester());
  const [year, setYear] = React.useState<number>(new Date().getFullYear());
  const [eventFilter, setEventFilter] = React.useState<string>('');
  const [events, setEvents] = React.useState<ChurchToolsEventDto[]>([]);
  const [showPlannedEntries, setShowPlannedEntries] = React.useState<boolean>(true);
  const [hiddenServiceIds, setHiddenServiceIds] = React.useState<number[]>([]);
  const yearOptions = React.useMemo(() => {
    const currentYear = new Date().getFullYear();
    return [currentYear - 1, currentYear, currentYear + 1];
  }, []);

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

  const serviceNameById = React.useMemo(() => {
    const map = new Map<number, string>();
    services?.forEach((service) => {
      map.set(service.id, service.name);
    });

    return map;
  }, [services]);

  const loadEvents = React.useCallback(async () => {
    const { startDate, endDate } = getSemesterRange(year, semester);
    const response = await fetchEvents({
      startDate: startDate.toISOString(),
      endDate: endDate.toISOString(),
      serviceId: undefined,
    });

    setEvents(response.events);
  }, [fetchEvents, semester, year]);

  React.useEffect(() => {
    void loadEvents();
  }, [loadEvents]);

  const eventFilteredEvents = React.useMemo(() => {
    const normalizedFilter = eventFilter.trim().toLowerCase();
    if (!normalizedFilter) {
      return events;
    }

    return events.filter((event) => {
      const eventMatch = event.name.toLowerCase().includes(normalizedFilter);
      const calendarMatch = (event.calendarName ?? '').toLowerCase().includes(normalizedFilter);
      return eventMatch || calendarMatch;
    });
  }, [eventFilter, events]);

  const occurringServiceIds = React.useMemo(() => {
    const serviceIds = new Set<number>();
    eventFilteredEvents.forEach((event) => {
      event.serviceIds.forEach((serviceId) => {
        serviceIds.add(serviceId);
      });
    });

    return [...serviceIds].sort((a, b) => {
      const nameA = serviceNameById.get(a) ?? `Dienst ${a}`;
      const nameB = serviceNameById.get(b) ?? `Dienst ${b}`;
      return nameA.localeCompare(nameB, 'de-DE');
    });
  }, [eventFilteredEvents, serviceNameById]);

  React.useEffect(() => {
    setHiddenServiceIds((previous) => previous.filter((serviceId) => occurringServiceIds.includes(serviceId)));
  }, [occurringServiceIds]);

  const hiddenServiceSet = React.useMemo(() => new Set(hiddenServiceIds), [hiddenServiceIds]);

  const displayedEvents = React.useMemo(() => {
    return eventFilteredEvents.filter((event) => {
      if (event.serviceIds.length === 0) {
        return true;
      }

      return event.serviceIds.some((serviceId) => !hiddenServiceSet.has(serviceId));
    });
  }, [eventFilteredEvents, hiddenServiceSet]);

  const rows = React.useMemo<StaffingRow[]>(() => {
    return displayedEvents.map((event) => {
      const visibleServiceNames = event.serviceIds
        .filter((serviceId) => !hiddenServiceSet.has(serviceId))
        .map((serviceId) => serviceNameById.get(serviceId) ?? `Dienst ${serviceId}`);

      return {
        id: event.id,
        startDate: formatDateWithTime(event.startDate),
        name: event.name,
        calendarDisplay: `${event.calendarName ?? 'Unbekannter Kalender'}${event.calendarId ? ` (${event.calendarId})` : ''}`,
        servicesDisplay: visibleServiceNames.length > 0 ? visibleServiceNames.join(', ') : 'Keine sichtbaren Dienste',
        plannedEntries: plannedEntriesByEventId.get(event.id) ?? 0,
      };
    });
  }, [displayedEvents, hiddenServiceSet, plannedEntriesByEventId, serviceNameById]);

  const columns = React.useMemo(() => {
    const baseColumns = [
      createTableColumn<StaffingRow>({
        columnId: 'startDate',
        renderHeaderCell: () => 'Datum/Zeit',
        renderCell: (item) => item.startDate,
      }),
      createTableColumn<StaffingRow>({
        columnId: 'name',
        renderHeaderCell: () => 'Event',
        renderCell: (item) => item.name,
      }),
      createTableColumn<StaffingRow>({
        columnId: 'calendarDisplay',
        renderHeaderCell: () => 'Kalender',
        renderCell: (item) => item.calendarDisplay,
      }),
      createTableColumn<StaffingRow>({
        columnId: 'servicesDisplay',
        renderHeaderCell: () => 'Dienste',
        renderCell: (item) => item.servicesDisplay,
      }),
    ];

    if (!showPlannedEntries) {
      return baseColumns;
    }

    return [
      ...baseColumns,
      createTableColumn<StaffingRow>({
        columnId: 'plannedEntries',
        renderHeaderCell: () => 'Geplante Einsätze (intern)',
        renderCell: (item) => String(item.plannedEntries),
      }),
    ];
  }, [showPlannedEntries]);

  const toggleServiceVisibility = React.useCallback((serviceId: number, shouldShow: boolean) => {
    setHiddenServiceIds((current) => {
      const set = new Set(current);
      if (shouldShow) {
        set.delete(serviceId);
      } else {
        set.add(serviceId);
      }

      return [...set];
    });
  }, []);

  return (
    <div className={styles.container}>
      <Title1>Einsatzplan</Title1>

      <div className={styles.filterRow}>
        <Field label="Events filtern">
          <Input
            value={eventFilter}
            onChange={(_, data) => setEventFilter(data.value)}
            placeholder="Event- oder Kalendername..."
          />
        </Field>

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
          <Dropdown
            value={String(year)}
            selectedOptions={[String(year)]}
            onOptionSelect={(_, data) => {
              const nextYear = Number(data.optionValue);
              if (!Number.isNaN(nextYear)) {
                setYear(nextYear);
              }
            }}
          >
            {yearOptions.map((optionYear) => (
              <Option key={optionYear} value={String(optionYear)} text={String(optionYear)}>
                {optionYear}
              </Option>
            ))}
          </Dropdown>
        </Field>

        <Button appearance="primary" onClick={() => void loadEvents()} disabled={fetchEventsMutation.isPending}>
          {fetchEventsMutation.isPending ? 'Lädt...' : 'Events laden'}
        </Button>
      </div>

      <Card className={styles.servicesFilterCard}>
        <Text weight="semibold">Dienste aus gefilterten Events</Text>
        <div className={styles.servicesFilterList}>
          {occurringServiceIds.map((serviceId) => {
            const checked = !hiddenServiceSet.has(serviceId);
            return (
              <Checkbox
                key={serviceId}
                checked={checked}
                label={serviceNameById.get(serviceId) ?? `Dienst ${serviceId}`}
                onChange={(_, data) => toggleServiceVisibility(serviceId, !!data.checked)}
              />
            );
          })}
          {occurringServiceIds.length === 0 && <Text>Keine Dienste in den gefilterten Events gefunden.</Text>}
        </div>
      </Card>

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

      {fetchEventsMutation.isPending ? (
        <Spinner label="Events werden geladen..." />
      ) : (
        <DataGrid items={rows} columns={columns} className={styles.grid}>
          <DataGridHeader>
            <DataGridRow>
              {({ renderHeaderCell }) => <DataGridHeaderCell>{renderHeaderCell()}</DataGridHeaderCell>}
            </DataGridRow>
          </DataGridHeader>
          <DataGridBody<StaffingRow>>
            {({ item, rowId }) => (
              <DataGridRow<StaffingRow> key={rowId}>
                {({ renderCell }) => <DataGridCell>{renderCell(item)}</DataGridCell>}
              </DataGridRow>
            )}
          </DataGridBody>
        </DataGrid>
      )}

      {rows.length === 0 && !fetchEventsMutation.isPending && (
        <Text className={styles.emptyState}>Keine Events für den gewählten Filter gefunden.</Text>
      )}
    </div>
  );
};
