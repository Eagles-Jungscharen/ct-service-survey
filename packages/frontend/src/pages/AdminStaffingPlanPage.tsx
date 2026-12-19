import type { AssignmentDto, ChurchToolsEventDto } from '@ct-service-survey/shared';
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
  Option,
  Spinner,
  Text,
  Title1,
  createTableColumn,
  makeStyles,
  tokens,
} from '@fluentui/react-components';
import { useQueries } from '@tanstack/react-query';
import React from 'react';

import { useAppAuth } from '../hooks/useAppAuthContext';
import { useSaveStaffingPlanPreferences, useStaffingPlanPreferences } from '../hooks/useStaffingPlanPreferences';
import { useServices } from '../hooks/useServices';
import { useSurveys, useFetchChurchToolsEvents } from '../hooks/useSurveys';
import { assignmentsApi } from '../services/api';
import { ApiError } from '../services/api/client';

type SemesterValue = 'h1' | 'h2';

interface StaffingRow {
  eventId: number;
  startDate: string;
  name: string;
  calendarDisplay: string;
  assignedAll: string;
}

interface CalendarOption {
  key: string;
  label: string;
}

const useStyles = makeStyles({
  container: {
    padding: tokens.spacingVerticalXXL,
    maxWidth: '1400px',
    margin: '0 auto',
  },
  filterRow: {
    display: 'grid',
    gridTemplateColumns: '320px 220px 140px auto',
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
  grid: {
    marginTop: tokens.spacingVerticalM,
  },
  errorText: {
    color: tokens.colorPaletteRedForeground1,
  },
  infoText: {
    color: tokens.colorNeutralForeground2,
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

const getCalendarKey = (event: ChurchToolsEventDto): string => event.calendarId ?? '__unknown__';
const formatCtAssignment = (personId?: string, isAccepted?: boolean): string => {
  if (!personId) {
    return 'offen';
  }

  if (isAccepted === true) {
    return `${personId} (zugesagt)`;
  }

  if (isAccepted === false) {
    return `${personId} (abgelehnt)`;
  }

  return `${personId} (offen)`;
};

const serializePreferences = (selectedCalendarKeys: string[], selectedServiceIds: number[]): string => {
  return JSON.stringify({
    selectedCalendarKeys: [...selectedCalendarKeys].sort((a, b) => a.localeCompare(b, 'de-DE')),
    selectedServiceIds: [...selectedServiceIds].sort((a, b) => a - b),
  });
};

export const AdminStaffingPlanPage: React.FunctionComponent = () => {
  const styles = useStyles();
  const auth = useAppAuth();
  const { data: services } = useServices();
  const { data: surveys } = useSurveys();
  const fetchEventsMutation = useFetchChurchToolsEvents();
  const { mutateAsync: fetchEvents } = fetchEventsMutation;
  const staffingPlanPreferencesQuery = useStaffingPlanPreferences();
  const savePreferencesMutation = useSaveStaffingPlanPreferences();
  const { mutate: savePreferences } = savePreferencesMutation;

  const [semester, setSemester] = React.useState<SemesterValue>(getDefaultSemester());
  const [year, setYear] = React.useState<number>(new Date().getFullYear());
  const [events, setEvents] = React.useState<ChurchToolsEventDto[]>([]);
  const [selectedCalendarKeys, setSelectedCalendarKeys] = React.useState<string[]>([]);
  const [selectedServiceIds, setSelectedServiceIds] = React.useState<number[]>([]);

  const [preferencesReady, setPreferencesReady] = React.useState(false);
  const lastSavedPreferencesRef = React.useRef<string>('');

  const yearOptions = React.useMemo(() => {
    const currentYear = new Date().getFullYear();
    return [currentYear - 1, currentYear, currentYear + 1];
  }, []);

  const surveyIds = React.useMemo(() => (surveys ?? []).map((survey) => survey.id), [surveys]);

  const assignmentQueries = useQueries({
    queries: surveyIds.map((surveyId) => ({
      queryKey: ['assignments', 'survey', surveyId],
      queryFn: () => assignmentsApi.getAssignmentsForSurvey(surveyId, auth.token!),
      enabled: !!auth.token && auth.isAdmin,
      retry: false,
    })),
  });

  const assignmentLoading = assignmentQueries.some((query) => query.isPending);
  const assignmentErrors = assignmentQueries
    .map((query) => query.error)
    .filter((error): error is Error => error instanceof Error);
  const hasPermissionError = assignmentErrors.some((error) => error instanceof ApiError && error.code === 1003);
  const assignmentError = assignmentErrors.find((error) => !(error instanceof ApiError && error.code === 1003));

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

  const calendarOptions = React.useMemo<CalendarOption[]>(() => {
    const map = new Map<string, string>();
    events.forEach((event) => {
      const key = getCalendarKey(event);
      const label = event.calendarName ?? (event.calendarId ? `Kalender ${event.calendarId}` : 'Unbekannter Kalender');
      map.set(key, label);
    });

    return [...map.entries()]
      .map(([key, label]) => ({ key, label }))
      .sort((a, b) => a.label.localeCompare(b.label, 'de-DE'));
  }, [events]);

  React.useEffect(() => {
    if (preferencesReady || staffingPlanPreferencesQuery.isPending) {
      return;
    }

    const initialCalendarKeys = staffingPlanPreferencesQuery.data?.selectedCalendarKeys ?? [];
    const initialServiceIds = staffingPlanPreferencesQuery.data?.selectedServiceIds ?? [];
    setSelectedCalendarKeys(initialCalendarKeys);
    setSelectedServiceIds(initialServiceIds);
    lastSavedPreferencesRef.current = serializePreferences(initialCalendarKeys, initialServiceIds);
    setPreferencesReady(true);
  }, [preferencesReady, staffingPlanPreferencesQuery.data, staffingPlanPreferencesQuery.isPending]);

  React.useEffect(() => {
    if (!preferencesReady || calendarOptions.length === 0) {
      return;
    }

    const availableKeys = calendarOptions.map((option) => option.key);
    setSelectedCalendarKeys((current) => {
      const filtered = current.filter((key) => availableKeys.includes(key));
      return filtered.length > 0 ? filtered : availableKeys;
    });
  }, [calendarOptions, preferencesReady]);

  const selectedCalendarSet = React.useMemo(() => new Set(selectedCalendarKeys), [selectedCalendarKeys]);

  const calendarFilteredEvents = React.useMemo(() => {
    return events
      .filter((event) => selectedCalendarSet.has(getCalendarKey(event)))
      .sort((a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime());
  }, [events, selectedCalendarSet]);

  const occurringServiceIds = React.useMemo(() => {
    const ids = new Set<number>();
    calendarFilteredEvents.forEach((event) => {
      event.serviceAssignments.forEach((service) => ids.add(service.serviceId));
    });

    return [...ids].sort((a, b) => {
      const nameA = serviceNameById.get(a) ?? `Dienst ${a}`;
      const nameB = serviceNameById.get(b) ?? `Dienst ${b}`;
      return nameA.localeCompare(nameB, 'de-DE');
    });
  }, [calendarFilteredEvents, serviceNameById]);

  React.useEffect(() => {
    if (!preferencesReady || occurringServiceIds.length === 0) {
      return;
    }

    setSelectedServiceIds((current) => {
      const filtered = current.filter((serviceId) => occurringServiceIds.includes(serviceId));
      return filtered.length > 0 ? filtered : occurringServiceIds;
    });
  }, [occurringServiceIds, preferencesReady]);

  React.useEffect(() => {
    // Konnte die Auswahl nicht geladen werden, wird auch nichts überschrieben
    if (!preferencesReady || !staffingPlanPreferencesQuery.data) {
      return;
    }

    const currentSerialized = serializePreferences(selectedCalendarKeys, selectedServiceIds);
    if (currentSerialized === lastSavedPreferencesRef.current) {
      return;
    }

    const timeoutId = window.setTimeout(() => {
      lastSavedPreferencesRef.current = currentSerialized;
      savePreferences({ selectedCalendarKeys, selectedServiceIds });
    }, 350);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [preferencesReady, savePreferences, selectedCalendarKeys, selectedServiceIds, staffingPlanPreferencesQuery.data]);

  const selectedServiceSet = React.useMemo(() => new Set(selectedServiceIds), [selectedServiceIds]);

  const displayedEvents = React.useMemo(() => {
    return calendarFilteredEvents.filter((event) => {
      if (event.serviceAssignments.length === 0) {
        return true;
      }

      return event.serviceAssignments.some((service) => selectedServiceSet.has(service.serviceId));
    });
  }, [calendarFilteredEvents, selectedServiceSet]);

  const serviceDateMetaById = React.useMemo(() => {
    const map = new Map<string, { eventId: number; serviceId: number }>();
    surveys?.forEach((survey) => {
      survey.dates.forEach((serviceDate) => {
        const serviceId = Number(serviceDate.serviceType);
        if (!Number.isNaN(serviceId)) {
          map.set(serviceDate.id, { eventId: serviceDate.eventId, serviceId });
        }
      });
    });
    return map;
  }, [surveys]);

  const assignments = React.useMemo(() => {
    return assignmentQueries.flatMap((query) => (query.data ?? []) as AssignmentDto[]);
  }, [assignmentQueries]);

  const assignedByEventAndService = React.useMemo(() => {
    const map = new Map<string, Set<string>>();

    assignments.forEach((assignment) => {
      const meta = serviceDateMetaById.get(assignment.serviceDateId);
      if (!meta) {
        return;
      }

      const key = `${meta.eventId}:${meta.serviceId}`;
      const existing = map.get(key) ?? new Set<string>();
      existing.add(assignment.userName);
      map.set(key, existing);
    });

    return map;
  }, [assignments, serviceDateMetaById]);

  const assignedByEvent = React.useMemo(() => {
    const map = new Map<number, Set<string>>();

    assignedByEventAndService.forEach((names, key) => {
      const eventId = Number(key.split(':')[0]);
      const existing = map.get(eventId) ?? new Set<string>();
      names.forEach((name) => existing.add(name));
      map.set(eventId, existing);
    });

    return map;
  }, [assignedByEventAndService]);

  const rows = React.useMemo<StaffingRow[]>(() => {
    return displayedEvents.map((event) => ({
      eventId: event.id,
      startDate: formatDateWithTime(event.startDate),
      name: event.name,
      calendarDisplay: `${event.calendarName ?? 'Unbekannter Kalender'}${event.calendarId ? ` (${event.calendarId})` : ''}`,
      assignedAll: [...(assignedByEvent.get(event.id) ?? new Set<string>())].sort((a, b) => a.localeCompare(b, 'de-DE')).join(', ') || '—',
    }));
  }, [assignedByEvent, displayedEvents]);

  const eventById = React.useMemo(() => {
    const map = new Map<number, ChurchToolsEventDto>();
    displayedEvents.forEach((event) => map.set(event.id, event));
    return map;
  }, [displayedEvents]);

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
        columnId: 'assignedAll',
        renderHeaderCell: () => 'Eingeteilte Personen (gesamt)',
        renderCell: (item) => item.assignedAll,
      }),
    ];

    const serviceColumns = selectedServiceIds.map((serviceId) =>
      createTableColumn<StaffingRow>({
        columnId: `service-${serviceId}`,
        renderHeaderCell: () => serviceNameById.get(serviceId) ?? `Dienst ${serviceId}`,
        renderCell: (item) => {
          const event = eventById.get(item.eventId);
          const ctService = event?.serviceAssignments.find((service) => service.serviceId === serviceId);
          if (!ctService) {
            return '—';
          }

          if (ctService.personId) {
            return formatCtAssignment(ctService.personId, ctService.isAccepted ?? undefined);
          }

          const names = assignedByEventAndService.get(`${item.eventId}:${serviceId}`);
          if (!names || names.size === 0) {
            return 'offen';
          }

          return [...names].sort((a, b) => a.localeCompare(b, 'de-DE')).join(', ');
        },
      }),
    );

    return [...baseColumns, ...serviceColumns];
  }, [assignedByEventAndService, eventById, selectedServiceIds, serviceNameById]);

  const isLoading = fetchEventsMutation.isPending || assignmentLoading || staffingPlanPreferencesQuery.isLoading;

  return (
    <div className={styles.container}>
      <Title1>Einsatzplan</Title1>

      <div className={styles.filterRow}>
        <Field label="Kalender (Mehrfachauswahl)">
          <Dropdown
            multiselect
            value={`${selectedCalendarKeys.length} ausgewählt`}
            selectedOptions={selectedCalendarKeys}
            onOptionSelect={(_, data) => {
              setSelectedCalendarKeys(data.selectedOptions ?? []);
            }}
          >
            {calendarOptions.map((calendar) => (
              <Option key={calendar.key} value={calendar.key} text={calendar.label}>
                {calendar.label}
              </Option>
            ))}
          </Dropdown>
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
            <Option value="h1" text="Januar - Juni">Januar - Juni</Option>
            <Option value="h2" text="Juli - Dezember">Juli - Dezember</Option>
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
          {occurringServiceIds.map((serviceId) => (
            <Checkbox
              key={serviceId}
              checked={selectedServiceSet.has(serviceId)}
              label={serviceNameById.get(serviceId) ?? `Dienst ${serviceId}`}
              onChange={(_, data) => {
                const checked = !!data.checked;
                setSelectedServiceIds((current) => {
                  const set = new Set(current);
                  if (checked) {
                    set.add(serviceId);
                  } else {
                    set.delete(serviceId);
                  }
                  return [...set].sort((a, b) => a - b);
                });
              }}
            />
          ))}
          {occurringServiceIds.length === 0 && <Text>Keine Dienste in den gefilterten Events gefunden.</Text>}
        </div>
      </Card>

      {fetchEventsMutation.isError && (
        <Text className={styles.errorText}>
          Fehler beim Laden des Einsatzplans: {fetchEventsMutation.error.message}
        </Text>
      )}

      {staffingPlanPreferencesQuery.error instanceof Error && (
        <Text className={styles.errorText}>
          Fehler beim Laden der gespeicherten Auswahl: {staffingPlanPreferencesQuery.error.message}
        </Text>
      )}

      {savePreferencesMutation.error instanceof Error && (
        <Text className={styles.errorText}>
          Fehler beim Speichern der Auswahl: {savePreferencesMutation.error.message}
        </Text>
      )}

      {hasPermissionError && (
        <Text className={styles.infoText}>
          Einteilungen konnten teilweise nicht geladen werden, weil für einzelne Umfragen keine Berechtigung vorliegt.
        </Text>
      )}

      {assignmentError && (
        <Text className={styles.errorText}>
          Fehler beim Laden der Einteilungen: {assignmentError.message}
        </Text>
      )}

      {isLoading ? (
        <Spinner label="Daten werden geladen..." />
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

      {rows.length === 0 && !isLoading && (
        <Text className={styles.emptyState}>Keine Events für die aktuelle Auswahl gefunden.</Text>
      )}
    </div>
  );
};
