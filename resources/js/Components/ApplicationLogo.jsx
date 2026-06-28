export default function ApplicationLogo(props) {
    return (
        <img
            {...props}
            src="/images/logo.png"
            alt="Leephone Logo"
            className={`object-contain ${props.className || ''}`}
        />
    );
}