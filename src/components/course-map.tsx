import Link from "next/link";
import { CourseIcon, courses, type CourseId } from "../content/courses";
import styles from "./course-map.module.css";

type Props = {
  course: CourseId;
  /** Базовый адрес дисциплины, например /web-development/web */
  base: string;
};

/** Оглавление дисциплины: разделы по порядку, внутри — лекции и практики в порядке прохождения. */
export function CourseMap({ course, base }: Props) {
  return (
    <>
      {courses[course].map((section) => (
        <section key={section.id} aria-labelledby={`course-${section.id}`}>
          <h2 id={`course-${section.id}`} className={styles.heading}>
            <CourseIcon name={section.icon} size={22} />
            {section.title}
          </h2>
          <ul className={styles.list}>
            {section.items.map((item) => (
              <li key={item.slug} className={item.kind === "practice" ? styles.practice : undefined}>
                {item.kind === "practice" && <CourseIcon name="practice" size={15} />}
                <Link href={`${base}/${item.slug}`}>{item.title}</Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </>
  );
}
