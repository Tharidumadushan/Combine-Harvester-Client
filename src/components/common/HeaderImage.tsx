'use client'
const HeaderImage: React.FC = () => {
    return (<div>
        <a href="http://localhost:3000/en/dashboard">
            <img src="/logo.png" width={80} />
        </a>
        <h1 className="text-xl font-bold text-green-700"></h1>
    </div>)
}

export default HeaderImage;