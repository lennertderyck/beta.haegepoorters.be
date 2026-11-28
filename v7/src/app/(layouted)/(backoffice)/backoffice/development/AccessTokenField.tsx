"use client";

import Button from "@/components/basics/Button/Button";
import Field, { FieldLabel } from "@/components/basics/Field/Field";
import Icon from "@/components/basics/Icon/Icon";
import Textarea from "@/components/basics/Textarea/Textarea";
import dayjs from "dayjs";
import { FC, useState } from "react";

interface Props {
  value: string;
  expiresAt?: Date;
}

const AccessTokenField: FC<Props> = ({ value, expiresAt }) => {
  const [isCopied, setIsCopied] = useState(false);

  const onCopyButtonClick = async () => {
    await navigator.clipboard.writeText(value);
    setIsCopied(true);
  };

  const formattedExpiry = expiresAt
    ? `${dayjs(expiresAt).format("DD/MM/YYYY HH:mm")}`
    : "Onbekend";

  return (
    <div className="flex flex-col gap-3">
      <Field>
        <FieldLabel>Access token</FieldLabel>
        <p className="mb-2">
          <small className="leading-2">
            Deze token wordt gebruikt voor toegang tot de groepsadministratie
            API. Bewaar deze token veilig en deel deze niet met anderen. Deze
            token is geldid tot <strong>{formattedExpiry}</strong>.
          </small>
        </p>
        <Textarea
          value={value}
          readOnly
          rows={6}
          className="font-mono text-sm break-all"
          onFocus={(e) => e.target.select()}
        />
      </Field>
      <Button type="button" variant="primary" onClick={onCopyButtonClick}>
        <Icon name={isCopied ? "check-line" : "file-copy-line"} />
        {isCopied ? "Gekopieerd" : "Token kopiëren"}
      </Button>
    </div>
  );
};

export default AccessTokenField;
