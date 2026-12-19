import {
    Badge,
    Card,
    CardHeader,
    Spinner,
    Text,
    Title1,
    Subtitle1,
    makeStyles,
    tokens,
} from '@fluentui/react-components'

import { useAppAuth } from '../hooks/useAppAuthContext'
import { useServices } from '../hooks/useServices'

const useStyles = makeStyles({
    container: {
        maxWidth: '1200px',
        margin: '0 auto',
        padding: tokens.spacingVerticalXXL,
    },
    grid: {
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
        gap: tokens.spacingHorizontalL,
        marginBottom: tokens.spacingVerticalXL,
    },
    card: {
        height: '100%',
    },
    list: {
        display: 'flex',
        flexDirection: 'column',
        gap: tokens.spacingVerticalS,
        padding: `${tokens.spacingVerticalM} ${tokens.spacingHorizontalL} ${tokens.spacingVerticalL}`,
    },
    badges: {
        display: 'flex',
        flexWrap: 'wrap',
        gap: tokens.spacingHorizontalS,
    },
    section: {
        marginTop: tokens.spacingVerticalXL,
    },
    empty: {
        color: tokens.colorNeutralForeground3,
    },
})

export const ProfilePage: React.FunctionComponent = () => {
    const styles = useStyles()
    const { displayName, isAdmin, groups, editableServiceGroupIds } = useAppAuth()
    const { data: services, isLoading: servicesLoading, error: servicesError } = useServices()

    const editableServices = services?.filter((service) =>
        service.serviceGroupId != null &&
        editableServiceGroupIds.includes(service.serviceGroupId)
    ) ?? []

    if (servicesLoading) {
        return (
            <div className={styles.container}>
                <Spinner label="Profil wird geladen..." />
            </div>
        )
    }

    return (
        <div className={styles.container}>
            <Title1>Profil</Title1>

            <div className={styles.grid}>
                <Card className={styles.card}>
                    <CardHeader header={<Subtitle1>Benutzer</Subtitle1>} />
                    <div className={styles.list}>
                        <Text weight="semibold">{displayName || 'Unbekannter Benutzer'}</Text>
                        {isAdmin && <Badge appearance="filled" color="brand">Administrator</Badge>}
                    </div>
                </Card>

                <Card className={styles.card}>
                    <CardHeader header={<Subtitle1>Gruppen</Subtitle1>} />
                    <div className={styles.list}>
                        {groups.length > 0 ? (
                            <div className={styles.badges}>
                                {groups.map((group) => (
                                    <Badge key={group.id} appearance="outline">
                                        {group.title}
                                    </Badge>
                                ))}
                            </div>
                        ) : (
                            <Text className={styles.empty}>Keine Gruppen gefunden.</Text>
                        )}
                    </div>
                </Card>
            </div>

            <section className={styles.section}>
                <Subtitle1>Dienste, die du planen darfst</Subtitle1>

                {servicesError ? (
                    <Text>Die Dienste konnten nicht geladen werden: {servicesError.message}</Text>
                ) : editableServices.length > 0 ? (
                    <div className={styles.grid}>
                        {editableServices.map((service) => (
                            <Card key={service.id} className={styles.card}>
                                <CardHeader header={<Subtitle1>{service.name}</Subtitle1>} />
                            </Card>
                        ))}
                    </div>
                ) : (
                    <Text className={styles.empty}>Keine Dienste zum Planen gefunden.</Text>
                )}
            </section>
        </div>
    )
}
