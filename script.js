/* ==========================================
   E-COMMERCE DATA TRANSFORMATION PIPELINE
   JavaScript ES6+
   ========================================== */

// 1. Generate 50 raw orders
const categories = [
    "Electronics",
    "Fashion",
    "Home",
    "Beauty",
    "Sports"
];

const customers = [
    "Ayesha Khan",
    "Ali Ahmed",
    "Sara Malik",
    "Hamza Noor",
    "Zara Hussain",
    "Usman Raza",
    "Mina Shah",
    "Ahmed Ali",
    "Hira Siddiqui",
    "Bilal Abbas"
];

const rawOrders = Array.from({ length: 50 }, (_, index) => {
    const daysAgo = (index * 7) % 45;

    const orderDate = new Date();
    orderDate.setDate(orderDate.getDate() - daysAgo);

    return {
        orderId: `ORD-${1001 + index}`,
        customer: customers[index % customers.length],
        category: categories[index % categories.length],
        amount: 1500 + ((index * 1379) % 25000),
        status: index % 5 === 0 ? "Pending" :
                 index % 7 === 0 ? "Cancelled" : "Completed",
        date: orderDate.toISOString()
    };
});


// 2. Transformation pipeline
const transformOrders = (orders) => {

    // Calculate the last 30-day date range
    const now = new Date();
    const cutoffDate = new Date();
    cutoffDate.setDate(now.getDate() - 30);

    // Filter completed orders from last 30 days
    const recentCompletedOrders = orders
        .filter(order => order.status === "Completed")
        .filter(order => new Date(order.date) >= cutoffDate)
        .filter(order => new Date(order.date) <= now);

    // Calculate total revenue
    const totalRevenue = recentCompletedOrders
        .reduce((total, order) => total + order.amount, 0);

    // Calculate average order value
    const averageOrderValue = recentCompletedOrders.length
        ? totalRevenue / recentCompletedOrders.length
        : 0;

    // Format dates
    const formattedOrders = recentCompletedOrders.map(order => ({
        ...order,
        formattedDate: new Date(order.date).toLocaleDateString("en-PK", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        })
    }));

    // Group by category
    const categorySummary = formattedOrders
        .reduce((summary, order) => {
            const category = order.category;

            summary[category] = summary[category] || {
                orderCount: 0,
                revenue: 0
            };

            summary[category].orderCount += 1;
            summary[category].revenue += order.amount;

            return summary;
        }, {});

    // Convert object into array and sort by revenue
    const sortedCategories = Object.entries(categorySummary)
        .map(([category, data]) => ({
            category,
            orderCount: data.orderCount,
            revenue: data.revenue
        }))
        .sort((a, b) => b.revenue - a.revenue);

    // Return structured summary object
    return {
        totalRawOrders: orders.length,
        completedOrdersLast30Days: formattedOrders.length,
        totalRevenue,
        averageOrderValue: Number(averageOrderValue.toFixed(2)),
        categorySummary: sortedCategories,
        recentOrders: formattedOrders
    };
};


// 3. Run the pipeline
const analytics = transformOrders(rawOrders);


// 4. Format currency
const formatCurrency = (amount) =>
    new Intl.NumberFormat("en-PK", {
        style: "currency",
        currency: "PKR",
        maximumFractionDigits: 0
    }).format(amount);


// 5. Display KPI cards
const statsContainer = document.getElementById("stats");

statsContainer.innerHTML = [
    {
        label: "Raw Orders",
        value: analytics.totalRawOrders
    },
    {
        label: "Completed Orders (30 Days)",
        value: analytics.completedOrdersLast30Days
    },
    {
        label: "Total Revenue",
        value: formatCurrency(analytics.totalRevenue)
    },
    {
        label: "Average Order Value",
        value: formatCurrency(analytics.averageOrderValue)
    }
].map(stat => `
    <div class="stat-card">
        <p>${stat.label}</p>
        <h3>${stat.value}</h3>
    </div>
`).join("");


// 6. Display category revenue
const maxRevenue = analytics.categorySummary[0]?.revenue || 1;

document.getElementById("categories").innerHTML =
    analytics.categorySummary.map(item => `
        <div class="category-row">
            <span class="category-name">${item.category}</span>

            <div class="bar-track">
                <div class="bar-fill"
                     style="width:${(item.revenue / maxRevenue) * 100}%">
                </div>
            </div>

            <span class="category-revenue">
                ${formatCurrency(item.revenue)}
            </span>
        </div>
    `).join("");


// 7. Display recent completed orders
document.getElementById("orders").innerHTML =
    analytics.recentOrders
        .slice(0, 10)
        .map(order => `
            <tr>
                <td>${order.orderId}</td>
                <td>${order.customer}</td>
                <td>${order.category}</td>
                <td>${order.formattedDate}</td>
                <td class="amount">${formatCurrency(order.amount)}</td>
            </tr>
        `).join("");


// 8. Display the pipeline output
document.getElementById("summary").textContent =
    JSON.stringify(analytics, null, 2);


// 9. Console output for testing
console.log("Raw Orders:", rawOrders);
console.log("Transformation Result:", analytics);
console.log("Category Revenue:", analytics.categorySummary);